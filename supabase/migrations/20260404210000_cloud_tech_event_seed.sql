-- ============================================================
-- Cloud Technology Event (April 1, 2026) + Dummy RSVPs
-- ============================================================

-- Step 1: Insert the Cloud Technology event
-- Using a fixed UUID so we can reference it for RSVPs
INSERT INTO public.events (
  id,
  title,
  description,
  location,
  event_date,
  start_time,
  end_time,
  event_type,
  max_capacity,
  rsvp_required,
  created_at,
  updated_at
) VALUES (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'Cloud Technology Summit 2026',
  'An immersive workshop exploring the latest trends in cloud computing — covering AWS, Azure, GCP, containerization with Docker & Kubernetes, serverless architecture, and cloud-native development. Students and faculty gathered to learn, discuss, and demo live cloud deployments.',
  'Seminar Hall, Main Building, Samarth COE & M',
  '2026-04-01',
  '10:00:00',
  '16:00:00',
  'academic',
  120,
  true,
  '2026-03-25 09:00:00+00',
  '2026-03-25 09:00:00+00'
)
ON CONFLICT (id) DO NOTHING;


-- Step 2: Add dummy RSVP entries using actual users from your profiles table
-- We pick the first 15 users (students/professors) and assign varied RSVP statuses

INSERT INTO public.event_attendees (event_id, user_id, rsvp_status, attended_at)
SELECT
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890' AS event_id,
  p.id AS user_id,
  CASE (ROW_NUMBER() OVER (ORDER BY p.created_at) % 3)
    WHEN 0 THEN 'attending'
    WHEN 1 THEN 'attending'
    WHEN 2 THEN 'maybe'
    ELSE 'not_attending'
  END AS rsvp_status,
  NOW() - (RANDOM() * INTERVAL '3 days') AS attended_at
FROM public.profiles p
WHERE p.id IN (
  SELECT id FROM public.profiles ORDER BY created_at LIMIT 15
)
ON CONFLICT (event_id, user_id) DO NOTHING;

-- Manually set a few specific statuses for variety
-- Update some to 'not_attending' for realistic data
UPDATE public.event_attendees
SET rsvp_status = 'not_attending'
WHERE event_id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
  AND user_id IN (
    SELECT id FROM public.profiles ORDER BY created_at DESC LIMIT 3
  );

UPDATE public.event_attendees
SET rsvp_status = 'maybe'
WHERE event_id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
  AND user_id IN (
    SELECT id FROM public.profiles ORDER BY created_at OFFSET 5 LIMIT 3
  );

-- Confirm results
SELECT 
  e.title,
  e.event_date,
  COUNT(ea.id) AS total_rsvps,
  COUNT(CASE WHEN ea.rsvp_status = 'attending' THEN 1 END) AS attending,
  COUNT(CASE WHEN ea.rsvp_status = 'maybe' THEN 1 END) AS maybe,
  COUNT(CASE WHEN ea.rsvp_status = 'not_attending' THEN 1 END) AS not_attending
FROM public.events e
LEFT JOIN public.event_attendees ea ON ea.event_id = e.id
WHERE e.id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
GROUP BY e.title, e.event_date;
