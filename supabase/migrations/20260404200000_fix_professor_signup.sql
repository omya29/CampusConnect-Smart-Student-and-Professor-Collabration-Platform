-- Fix 1: Update the handle_new_user trigger to read role from user metadata
-- Previously it hardcoded 'student' for every signup.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_role app_role;
BEGIN
  -- Read role from signup metadata (set during signUp call), default to 'student'
  user_role := COALESCE(
    (NEW.raw_user_meta_data->>'role')::app_role,
    'student'
  );

  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    user_role
  )
  ON CONFLICT (id) DO UPDATE
    SET role = EXCLUDED.role,
        full_name = EXCLUDED.full_name,
        updated_at = now();

  -- Insert the correct role into user_roles as well
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, user_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Fix 2: Allow users to update their OWN profile role
-- (so client-side upsert from Auth.tsx can also work as a fallback)
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Fix 3: Allow users to insert/upsert their own role during signup
-- (the trigger runs as SECURITY DEFINER so it bypasses RLS,
--  but client-side upsert needs this as a fallback safety net)
DROP POLICY IF EXISTS "Only admins can insert roles" ON public.user_roles;
CREATE POLICY "Users can insert own role" ON public.user_roles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Keep admin-only for update/delete
DROP POLICY IF EXISTS "Only admins can update roles" ON public.user_roles;
CREATE POLICY "Only admins can update roles" ON public.user_roles
  FOR UPDATE TO authenticated USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Only admins can delete roles" ON public.user_roles;
CREATE POLICY "Only admins can delete roles" ON public.user_roles
  FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

-- Fix 4: Allow professors to create/update events
-- Previously only admins could — professors need this too
DROP POLICY IF EXISTS "Only admins can create events" ON public.events;
CREATE POLICY "Professors and admins can create events" ON public.events
  FOR INSERT TO authenticated WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('professor', 'admin')
    )
  );

DROP POLICY IF EXISTS "Only admins can update events" ON public.events;
CREATE POLICY "Professors and admins can update events" ON public.events
  FOR UPDATE TO authenticated USING (
    auth.uid() = created_by
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role IN ('professor', 'admin')
    )
  );

DROP POLICY IF EXISTS "Only admins can delete events" ON public.events;
CREATE POLICY "Professors and admins can delete events" ON public.events
  FOR DELETE TO authenticated USING (
    auth.uid() = created_by
    OR public.is_admin(auth.uid())
  );

-- Fix 5: Allow event_attendees UPDATE (for RSVP status changes)
DROP POLICY IF EXISTS "Users can update own rsvp" ON public.event_attendees;
CREATE POLICY "Users can update own rsvp" ON public.event_attendees
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);
