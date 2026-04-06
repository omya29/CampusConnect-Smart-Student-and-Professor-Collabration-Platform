-- Add to events
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS max_capacity INTEGER;
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS rsvp_required BOOLEAN DEFAULT TRUE;

-- Add to event_attendees
ALTER TABLE public.event_attendees ADD COLUMN IF NOT EXISTS rsvp_status TEXT DEFAULT 'attending' CHECK (rsvp_status IN ('attending', 'not_attending', 'maybe'));

-- Add to posts
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS is_announcement BOOLEAN DEFAULT FALSE;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS is_poll BOOLEAN DEFAULT FALSE;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS poll_question TEXT;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS poll_allow_multiple BOOLEAN DEFAULT FALSE;

-- Create poll_options table
CREATE TABLE IF NOT EXISTS public.poll_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    option_text TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create poll_votes table
CREATE TABLE IF NOT EXISTS public.poll_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    option_id UUID NOT NULL REFERENCES public.poll_options(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (post_id, user_id)
);

-- Set up RLS for poll_options
ALTER TABLE public.poll_options ENABLE ROW LEVEL SECURITY;

CREATE POLICY "poll_options_select_all" ON public.poll_options FOR SELECT USING (true);

CREATE POLICY "poll_options_insert_professor" ON public.poll_options FOR INSERT WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid() AND profiles.role IN ('professor', 'admin')
    )
);

CREATE POLICY "poll_options_update_professor" ON public.poll_options FOR UPDATE USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid() AND profiles.role IN ('professor', 'admin')
    )
);

CREATE POLICY "poll_options_delete_professor" ON public.poll_options FOR DELETE USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid() AND profiles.role IN ('professor', 'admin')
    )
);

-- Set up RLS for poll_votes
ALTER TABLE public.poll_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "poll_votes_select_all" ON public.poll_votes FOR SELECT USING (true);

CREATE POLICY "poll_votes_insert_auth" ON public.poll_votes FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "poll_votes_update_auth" ON public.poll_votes FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "poll_votes_delete_auth" ON public.poll_votes FOR DELETE USING (auth.uid() = user_id);
