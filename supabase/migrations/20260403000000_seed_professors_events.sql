-- ============================================================
-- SEED: 3 New Female Professors + 2 Events + 3 Professor Posts
-- Professors: Geeta Ghodke (DSBDA), Sanchita Panmand (Cloud Computing),
--             Rani Borhade (Web Technology)
-- Events: Blockchain Workshop (Apr 20), Web Tech Seminar (Apr 29)
-- ============================================================

DO $$
DECLARE
  -- New professor UUIDs (distinct range from existing ones)
  u_geeta    UUID := '33333333-0001-0001-0001-000000000001';
  u_sanchita UUID := '33333333-0002-0002-0002-000000000002';
  u_rani     UUID := '33333333-0003-0003-0003-000000000003';

BEGIN

-- ============================================================
-- 1. INSERT AUTH USERS (password: demo123)
-- ============================================================
INSERT INTO auth.users (
  id, instance_id, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, aud, role
) VALUES
(u_geeta,    '00000000-0000-0000-0000-000000000000', 'geeta.ghodke@college.edu',    crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Geeta Ghodke"}'::jsonb,    now(), now(), 'authenticated', 'authenticated'),
(u_sanchita, '00000000-0000-0000-0000-000000000000', 'sanchita.panmand@college.edu', crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Sanchita Panmand"}'::jsonb, now(), now(), 'authenticated', 'authenticated'),
(u_rani,     '00000000-0000-0000-0000-000000000000', 'rani.borhade@college.edu',     crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Rani Borhade"}'::jsonb,     now(), now(), 'authenticated', 'authenticated')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 2. UPSERT PROFILES
-- ============================================================
INSERT INTO public.profiles (id, full_name, department, role, bio, avatar_url, year, subject, created_at, updated_at)
VALUES
(u_geeta,    'Geeta Ghodke',    'Computer Engineering',  'professor', 'Data Science & Big Data Analytics expert with 10+ years. Passionate about turning raw data into meaningful insights.', '/avatars/prof_geeta.png',    '3rd Year', 'DSBDA',           now(), now()),
(u_sanchita, 'Sanchita Panmand','Information Technology', 'professor', 'Cloud Computing enthusiast and AWS Certified Educator. Helping students master scalable cloud architectures.', '/avatars/prof_sanchita.png', '3rd Year', 'Cloud Computing', now(), now()),
(u_rani,     'Rani Borhade',    'Information Technology', 'professor', 'Full-stack web developer turned educator. Teaching modern web technologies with a love for clean code.', '/avatars/prof_rani.png',     '3rd Year', 'Web Technology',  now(), now())
ON CONFLICT (id) DO UPDATE SET
  full_name  = EXCLUDED.full_name,
  department = EXCLUDED.department,
  role       = EXCLUDED.role,
  bio        = EXCLUDED.bio,
  avatar_url = EXCLUDED.avatar_url,
  year       = EXCLUDED.year,
  subject    = EXCLUDED.subject,
  updated_at = now();

-- Fix roles (trigger inserts 'student' by default)
DELETE FROM public.user_roles
WHERE user_id IN (u_geeta, u_sanchita, u_rani) AND role = 'student';

-- ============================================================
-- 3. UPSERT USER ROLES
-- ============================================================
INSERT INTO public.user_roles (user_id, role)
VALUES
(u_geeta,    'professor'),
(u_sanchita, 'professor'),
(u_rani,     'professor')
ON CONFLICT (user_id, role) DO NOTHING;

UPDATE public.profiles SET role = 'professor'
WHERE id IN (u_geeta, u_sanchita, u_rani);

-- ============================================================
-- 4. INSERT EVENTS (Blockchain Workshop + Web Tech Seminar)
-- ============================================================
INSERT INTO public.events (id, title, description, event_date, event_type, location, start_time, end_time, created_by, created_at, updated_at)
VALUES
(
  'eeeeeeee-0001-0001-0001-000000000001',
  '🔗 Blockchain Technology Workshop',
  'Introduction to blockchain, smart contracts, and real-world applications. Learn how distributed ledgers are transforming finance, supply chains, and identity management. Hands-on demo included.',
  '2026-04-20',
  'academic',
  'Seminar Hall A, Block 2',
  '10:00:00',
  '13:00:00',
  u_geeta,
  now(),
  now()
),
(
  'eeeeeeee-0002-0002-0002-000000000002',
  '🌐 Web Technology Seminar',
  'Modern web development trends, frameworks, and best practices. Explore React, Next.js, Tailwind CSS, and full-stack deployment strategies used in industry today.',
  '2026-04-29',
  'academic',
  'Seminar Hall B, Block 3',
  '02:00:00',
  '05:00:00',
  u_rani,
  now(),
  now()
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 5. INSERT PROFESSOR POSTS
-- ============================================================
INSERT INTO public.posts (id, user_id, content, hashtags, image_url, created_at, updated_at)
VALUES

-- Geeta Ghodke — DSBDA
(
  'aaaaaaaa-0001-0001-0001-000000000001',
  u_geeta,
  '📊 Big Data is not just about size — it''s about insights! In today''s DSBDA class we explored the 5 V''s: Volume, Velocity, Variety, Veracity, and Value. Remember: raw data is potential; processed data is power. Keep experimenting with Hadoop and Spark, 3rd year students! 🚀 #DSBDA #BigData #DataScience #MachineLearning',
  ARRAY['DSBDA','BigData','DataScience','MachineLearning','Analytics'],
  'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop',
  now() - interval ''5 hours'',
  now() - interval ''5 hours''
),

-- Sanchita Panmand — Cloud Computing
(
  'pppppppp-0002-0002-0002-000000000002',
  u_sanchita,
  '☁️ Cloud Computing tip of the day: Always choose the right service model! IaaS gives you full control, PaaS handles infrastructure so you focus on code, and SaaS is ready to use. Great session with 3rd year IT today on AWS EC2 and S3 bucket policies. Practice on the free tier! #CloudComputing #AWS #Scalability #DevOps',
  ARRAY['CloudComputing','AWS','IaaS','PaaS','SaaS','DevOps'],
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop',
  now() - interval ''2 hours'',
  now() - interval ''2 hours''
),

-- Rani Borhade — Web Technology
(
  'pppppppp-0003-0003-0003-000000000003',
  u_rani,
  '🌐 JavaScript tip: Master the Event Loop before diving into frameworks! Understanding asynchronous programming — callbacks, promises, and async/await — is what separates great developers from good ones. Today''s Web Technology lab focused on building a REST API with Node.js + Express. Try it yourself! #WebTechnology #JavaScript #NodeJS #FullStack',
  ARRAY['WebTechnology','JavaScript','NodeJS','React','FullStack','HTML','CSS'],
  'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800&auto=format&fit=crop',
  now() - interval ''1 hour'',
  now() - interval ''1 hour''
)

ON CONFLICT (id) DO NOTHING;

END $$;
