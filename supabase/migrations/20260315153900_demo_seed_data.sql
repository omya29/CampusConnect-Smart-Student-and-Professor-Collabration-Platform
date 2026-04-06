-- ============================================================
-- DEMO SEED DATA
-- 15 users (10 students + 5 professors) with:
--   - auth.users entries (password: demo123)
--   - public.profiles
--   - public.user_roles
--   - 2 branch-related posts each with image_url
-- ============================================================

-- We use fixed UUIDs so this migration is idempotent

DO $$
DECLARE
  -- Student UUIDs
  u_rahul    UUID := '11111111-0001-0001-0001-000000000001';
  u_priya    UUID := '11111111-0002-0002-0002-000000000002';
  u_amit     UUID := '11111111-0003-0003-0003-000000000003';
  u_sneha    UUID := '11111111-0004-0004-0004-000000000004';
  u_rohan    UUID := '11111111-0005-0005-0005-000000000005';
  u_neha     UUID := '11111111-0006-0006-0006-000000000006';
  u_arjun    UUID := '11111111-0007-0007-0007-000000000007';
  u_kavya    UUID := '11111111-0008-0008-0008-000000000008';
  u_aditya   UUID := '11111111-0009-0009-0009-000000000009';
  u_pooja    UUID := '11111111-0010-0010-0010-000000000010';
  -- Professor UUIDs
  u_anil     UUID := '22222222-0001-0001-0001-000000000001';
  u_meera    UUID := '22222222-0002-0002-0002-000000000002';
  u_rajesh   UUID := '22222222-0003-0003-0003-000000000003';
  u_sunita   UUID := '22222222-0004-0004-0004-000000000004';
  u_vivek    UUID := '22222222-0005-0005-0005-000000000005';

BEGIN

-- ============================================================
-- 1. INSERT AUTH USERS (password: demo123)
-- email_confirmed_at is set so users can log in immediately
-- ============================================================

INSERT INTO auth.users (
  id, instance_id, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, aud, role
) VALUES
-- Students
(u_rahul,  '00000000-0000-0000-0000-000000000000', 'rahul.sharma@student.edu',  crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Rahul Sharma"}'::jsonb,  now(), now(), 'authenticated', 'authenticated'),
(u_priya,  '00000000-0000-0000-0000-000000000000', 'priya.patel@student.edu',   crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Priya Patel"}'::jsonb,   now(), now(), 'authenticated', 'authenticated'),
(u_amit,   '00000000-0000-0000-0000-000000000000', 'amit.verma@student.edu',    crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Amit Verma"}'::jsonb,    now(), now(), 'authenticated', 'authenticated'),
(u_sneha,  '00000000-0000-0000-0000-000000000000', 'sneha.kulkarni@student.edu',crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Sneha Kulkarni"}'::jsonb, now(), now(), 'authenticated', 'authenticated'),
(u_rohan,  '00000000-0000-0000-0000-000000000000', 'rohan.gupta@student.edu',   crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Rohan Gupta"}'::jsonb,   now(), now(), 'authenticated', 'authenticated'),
(u_neha,   '00000000-0000-0000-0000-000000000000', 'neha.singh@student.edu',    crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Neha Singh"}'::jsonb,    now(), now(), 'authenticated', 'authenticated'),
(u_arjun,  '00000000-0000-0000-0000-000000000000', 'arjun.mehta@student.edu',   crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Arjun Mehta"}'::jsonb,   now(), now(), 'authenticated', 'authenticated'),
(u_kavya,  '00000000-0000-0000-0000-000000000000', 'kavya.nair@student.edu',    crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Kavya Nair"}'::jsonb,    now(), now(), 'authenticated', 'authenticated'),
(u_aditya, '00000000-0000-0000-0000-000000000000', 'aditya.joshi@student.edu',  crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Aditya Joshi"}'::jsonb,  now(), now(), 'authenticated', 'authenticated'),
(u_pooja,  '00000000-0000-0000-0000-000000000000', 'pooja.deshmukh@student.edu',crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Pooja Deshmukh"}'::jsonb, now(), now(), 'authenticated', 'authenticated'),
-- Professors
(u_anil,   '00000000-0000-0000-0000-000000000000', 'anil.kumar@college.edu',   crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Dr. Anil Kumar"}'::jsonb,   now(), now(), 'authenticated', 'authenticated'),
(u_meera,  '00000000-0000-0000-0000-000000000000', 'meera.iyer@college.edu',   crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Dr. Meera Iyer"}'::jsonb,   now(), now(), 'authenticated', 'authenticated'),
(u_rajesh, '00000000-0000-0000-0000-000000000000', 'rajesh.gupta@college.edu', crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Dr. Rajesh Gupta"}'::jsonb, now(), now(), 'authenticated', 'authenticated'),
(u_sunita, '00000000-0000-0000-0000-000000000000', 'sunita.patil@college.edu', crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Dr. Sunita Patil"}'::jsonb, now(), now(), 'authenticated', 'authenticated'),
(u_vivek,  '00000000-0000-0000-0000-000000000000', 'vivek.sharma@college.edu', crypt('demo123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}'::jsonb, '{"full_name":"Dr. Vivek Sharma"}'::jsonb, now(), now(), 'authenticated', 'authenticated')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 2. UPSERT PROFILES
-- The handle_new_user() trigger auto-creates a basic profile row.
-- We upsert to fill in the full details.
-- Avatars: using DiceBear API for deterministic avatars
-- ============================================================

INSERT INTO public.profiles (id, full_name, department, role, bio, avatar_url, year, created_at, updated_at)
VALUES
-- Students
-- Male photos: pravatar.cc/150?img=N  (1–70 available)
-- Female photos: using higher numbers which typically show women
(u_rahul,  'Rahul Sharma',   'Computer Engineering', 'student',   'Passionate about algorithms and competitive programming. #CPP #DSA',          'https://i.pravatar.cc/150?img=11',  '3rd Year', now(), now()),
(u_priya,  'Priya Patel',    'Information Technology','student',   'Web dev enthusiast. Building cool projects with React & Node.js. #WebDev',     'https://i.pravatar.cc/150?img=47',  '2nd Year', now(), now()),
(u_amit,   'Amit Verma',     'Mechanical',           'student',   'CAD design lover. Interested in manufacturing processes and robotics. #CAD',    'https://i.pravatar.cc/150?img=15',  '3rd Year', now(), now()),
(u_sneha,  'Sneha Kulkarni', 'Electronics',          'student',   'VLSI and embedded systems enthusiast. Love tinkering with circuits. #VLSI',     'https://i.pravatar.cc/150?img=56',  '4th Year', now(), now()),
(u_rohan,  'Rohan Gupta',    'Computer Engineering', 'student',   'ML & AI explorer. Currently learning deep learning frameworks. #AI #Python',    'https://i.pravatar.cc/150?img=21',  '4th Year', now(), now()),
(u_neha,   'Neha Singh',     'Civil',                'student',   'Interested in sustainable construction and smart city infrastructure. #Civil',   'https://i.pravatar.cc/150?img=44',  '2nd Year', now(), now()),
(u_arjun,  'Arjun Mehta',    'Information Technology','student',  'Cybersecurity & networking nerd. CTF player in my free time. #CyberSec',        'https://i.pravatar.cc/150?img=32',  '3rd Year', now(), now()),
(u_kavya,  'Kavya Nair',     'Electronics',          'student',   'Signal processing & IoT projects. Working on smart home automation. #IoT',      'https://i.pravatar.cc/150?img=49',  '3rd Year', now(), now()),
(u_aditya, 'Aditya Joshi',   'Computer Engineering', 'student',   'Full-stack developer and open source contributor. #OpenSource #FullStack',      'https://i.pravatar.cc/150?img=18',  '2nd Year', now(), now()),
(u_pooja,  'Pooja Deshmukh', 'Mechanical',           'student',   'Thermal engineering and fluid mechanics enthusiast. Love FEA simulations. #FEA','https://i.pravatar.cc/150?img=57',  '4th Year', now(), now()),
-- Professors (older-looking portraits)
(u_anil,   'Dr. Anil Kumar',   'Computer Engineering', 'professor', 'Professor of Computer Science with 15+ years in algorithms & OS research.', 'https://i.pravatar.cc/150?img=7',   NULL, now(), now()),
(u_meera,  'Dr. Meera Iyer',   'Information Technology','professor','Assistant Professor specializing in databases and cloud computing.',           'https://i.pravatar.cc/150?img=45',  NULL, now(), now()),
(u_rajesh, 'Dr. Rajesh Gupta', 'Mechanical',           'professor', 'HOD Mechanical Dept. Expert in thermodynamics and fluid mechanics.',           'https://i.pravatar.cc/150?img=3',   NULL, now(), now()),
(u_sunita, 'Dr. Sunita Patil', 'Electronics',          'professor', 'Associate Professor specializing in VLSI design and signal processing.',       'https://i.pravatar.cc/150?img=48',  NULL, now(), now()),
(u_vivek,  'Dr. Vivek Sharma', 'Civil',                'professor', 'Professor of Structural Engineering with research in green construction.',     'https://i.pravatar.cc/150?img=12',  NULL, now(), now())
ON CONFLICT (id) DO UPDATE SET
  full_name  = EXCLUDED.full_name,
  department = EXCLUDED.department,
  role       = EXCLUDED.role,
  bio        = EXCLUDED.bio,
  avatar_url = EXCLUDED.avatar_url,
  year       = EXCLUDED.year,
  updated_at = now();

-- ============================================================
-- 3. UPSERT USER ROLES
-- ============================================================

INSERT INTO public.user_roles (user_id, role)
VALUES
-- Students
(u_rahul,  'student'),
(u_priya,  'student'),
(u_amit,   'student'),
(u_sneha,  'student'),
(u_rohan,  'student'),
(u_neha,   'student'),
(u_arjun,  'student'),
(u_kavya,  'student'),
(u_aditya, 'student'),
(u_pooja,  'student'),
-- Professors
(u_anil,   'professor'),
(u_meera,  'professor'),
(u_rajesh, 'professor'),
(u_sunita, 'professor'),
(u_vivek,  'professor')
ON CONFLICT (user_id, role) DO NOTHING;

-- Fix professor roles: the trigger inserts 'student' by default, and we just inserted 'professor' above.
-- Delete the 'student' role for professors to avoid constraint violations.
DELETE FROM public.user_roles 
WHERE user_id IN (u_anil, u_meera, u_rajesh, u_sunita, u_vivek) AND role = 'student';

UPDATE public.profiles SET role = 'professor'
WHERE id IN (u_anil, u_meera, u_rajesh, u_sunita, u_vivek);

-- ============================================================
-- 4. INSERT 2 POSTS PER USER WITH BRANCH-RELATED CONTENT
-- image_url: using Picsum photos (stable, public, no auth needed)
-- Images are tied to specific tech/engineering themes via seed IDs
-- ============================================================

INSERT INTO public.posts (id, user_id, content, hashtags, image_url, created_at, updated_at)
VALUES

-- ---- Rahul Sharma (Computer Engineering) ----
(gen_random_uuid(), u_rahul,
 'Just finished implementing a binary search tree with AVL balancing in C++! 🌳 The rotation logic was tricky but super satisfying once the tree stayed balanced on every insertion. Drop your favourite DSA problems below! #DSA #CPP #ComputerEngineering',
 ARRAY['DSA','CPP','ComputerEngineering','Algorithms'],
 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop',
 now() - interval '2 days', now() - interval '2 days'),

(gen_random_uuid(), u_rahul,
 'Our team placed Top 10 in the inter-college hackathon! 🏆 We built a real-time chat app using WebSockets and Redis pub-sub. The 24-hour grind was absolutely worth it. #Hackathon #ComputerEngineering #CampusLife',
 ARRAY['Hackathon','ComputerEngineering','CampusLife','WebSockets'],
 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop',
 now() - interval '1 day', now() - interval '1 day'),

-- ---- Priya Patel (Information Technology) ----
(gen_random_uuid(), u_priya,
 'Deployed my first full-stack project on Vercel + Supabase! 🚀 A study group finder for our college — students can post sessions, join groups, and chat live. Link in bio. #IT #WebDev #React #Supabase',
 ARRAY['IT','WebDev','React','Supabase','FullStack'],
 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&auto=format&fit=crop',
 now() - interval '3 days', now() - interval '3 days'),

(gen_random_uuid(), u_priya,
 'Database design is an art form! 📊 Spent studying ER diagrams and normalization up to 3NF for our IT lab project. Anyone else find schema design surprisingly satisfying? #Database #IT #Normalization',
 ARRAY['Database','IT','Normalization','SQL'],
 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&auto=format&fit=crop',
 now() - interval '5 hours', now() - interval '5 hours'),

-- ---- Amit Verma (Mechanical) ----
(gen_random_uuid(), u_amit,
 'Finished my CAD model of a differential gear assembly in SolidWorks today! ⚙️ The constraint management in assembly mode is something else — took 3 iterations to get the mating conditions right. #CAD #Mechanical #SolidWorks',
 ARRAY['CAD','Mechanical','SolidWorks','GearDesign'],
 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&auto=format&fit=crop',
 now() - interval '4 days', now() - interval '4 days'),

(gen_random_uuid(), u_amit,
 'Attended the workshop on CNC machining and precision manufacturing today 🏭. Mind blown by how tolerances of ±0.01mm are achieved consistently. The future of manufacturing is incredibly precise! #Mechanical #Manufacturing #CNC',
 ARRAY['Mechanical','Manufacturing','CNC','Precision'],
 'https://images.unsplash.com/photo-1565514158740-064f33bd6b11?w=800&auto=format&fit=crop',
 now() - interval '2 hours', now() - interval '2 hours'),

-- ---- Sneha Kulkarni (Electronics) ----
(gen_random_uuid(), u_sneha,
 'Completed my VLSI project on designing a 4-bit ALU using Cadence Virtuoso! 🔬 The layout vs schematic check (LVS) finally passed after countless DRC fixes. Electronics folks will understand the pain 😄 #VLSI #Electronics #Cadence',
 ARRAY['VLSI','Electronics','Cadence','ALU'],
 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop',
 now() - interval '6 days', now() - interval '6 days'),

(gen_random_uuid(), u_sneha,
 'Built a temperature monitoring system using Arduino + DHT22 + OLED display! 🌡️ Readings are accurate to ±0.5°C. Next step: connect it to an IoT dashboard over WiFi. #Embedded #Electronics #Arduino #IoT',
 ARRAY['Embedded','Electronics','Arduino','IoT'],
 'https://images.unsplash.com/photo-1553406830-ef2513450d76?w=800&auto=format&fit=crop',
 now() - interval '1 day 3 hours', now() - interval '1 day 3 hours'),

-- ---- Rohan Gupta (Computer Engineering) ----
(gen_random_uuid(), u_rohan,
 'Training my first CNN model for image classification on the CIFAR-10 dataset 🤖. Achieved 87% accuracy after fine-tuning the learning rate scheduler. Deep learning is pure magic! #ML #AI #DeepLearning #ComputerEngineering',
 ARRAY['ML','AI','DeepLearning','ComputerEngineering','Python'],
 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&auto=format&fit=crop',
 now() - interval '3 days', now() - interval '3 days'),

(gen_random_uuid(), u_rohan,
 'Just set up a Docker container for my ML pipeline — reproducibility is everything! 🐳 No more "works on my machine" excuses. Containerisation + GitHub Actions CI makes life so much easier. #ComputerEngineering #Docker #MLOps',
 ARRAY['ComputerEngineering','Docker','MLOps','DevOps'],
 'https://images.unsplash.com/photo-1599584183897-fde44d59e1e3?w=800&auto=format&fit=crop',
 now() - interval '8 hours', now() - interval '8 hours'),

-- ---- Neha Singh (Civil) ----
(gen_random_uuid(), u_neha,
 'Site visit to the ongoing flyover construction near campus today! 🏗️ Seeing the post-tensioned girders being placed was incredible — theory finally meets reality. #Civil #Construction #Structures',
 ARRAY['Civil','Construction','Structures','SiteVisit'],
 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&auto=format&fit=crop',
 now() - interval '2 days', now() - interval '2 days'),

(gen_random_uuid(), u_neha,
 'Working on my project about green building materials — recycled aggregate concrete reduces CO2 by up to 40%! 🌱 Sustainable construction is the future. #Civil #GreenBuilding #Sustainability #Concrete',
 ARRAY['Civil','GreenBuilding','Sustainability','Concrete'],
 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&auto=format&fit=crop',
 now() - interval '4 hours', now() - interval '4 hours'),

-- ---- Arjun Mehta (Information Technology) ----
(gen_random_uuid(), u_arjun,
 'Participated in a CTF (Capture The Flag) competition this weekend and cracked 6 challenges! 🔐 Buffer overflow exploit was the toughest — reading about stack canaries paid off. #CyberSec #IT #CTF #Hacking',
 ARRAY['CyberSec','IT','CTF','EthicalHacking'],
 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop',
 now() - interval '5 days', now() - interval '5 days'),

(gen_random_uuid(), u_arjun,
 'Set up a home lab with pfSense firewall + Wireshark for network traffic analysis 📡. Monitoring your own network traffic teaches you so much about protocols. #Networking #IT #CyberSec #pfSense',
 ARRAY['Networking','IT','CyberSec','pfSense','Wireshark'],
 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop',
 now() - interval '1 day 6 hours', now() - interval '1 day 6 hours'),

-- ---- Kavya Nair (Electronics) ----
(gen_random_uuid(), u_kavya,
 'My smart home automation prototype is working! 💡 Used ESP32 + MQTT to control lights via a mobile app. Latency is under 50ms on local WiFi. Next step: voice control with Google Assistant. #IoT #Electronics #SmartHome #ESP32',
 ARRAY['IoT','Electronics','SmartHome','ESP32','MQTT'],
 'https://images.unsplash.com/photo-1558002038-1055907df827?w=800&auto=format&fit=crop',
 now() - interval '3 days', now() - interval '3 days'),

(gen_random_uuid(), u_kavya,
 'Studying convolution and Z-transforms for my Digital Signal Processing exam next week 📈. The math is dense but the applications in audio processing and communication are fascinating! #DSP #Electronics #SignalProcessing',
 ARRAY['DSP','Electronics','SignalProcessing','ZTransform'],
 'https://images.unsplash.com/photo-1487058792275-0ad4aaf24ca7?w=800&auto=format&fit=crop',
 now() - interval '6 hours', now() - interval '6 hours'),

-- ---- Aditya Joshi (Computer Engineering) ----
(gen_random_uuid(), u_aditya,
 'Contributed my first PR to an open-source project on GitHub 🎉! Fixed a race condition in a Node.js event emitter — small fix but it feels amazing to give back to the community. #OpenSource #ComputerEngineering #NodeJS',
 ARRAY['OpenSource','ComputerEngineering','NodeJS','GitHub'],
 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=800&auto=format&fit=crop',
 now() - interval '4 days', now() - interval '4 days'),

(gen_random_uuid(), u_aditya,
 'Started learning Rust this semester 🦀 — the ownership model is unlike anything I have programmed before. No garbage collector yet super memory safe. This is the future of systems programming! #Rust #ComputerEngineering #Systems',
 ARRAY['Rust','ComputerEngineering','Systems','Programming'],
 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800&auto=format&fit=crop',
 now() - interval '10 hours', now() - interval '10 hours'),

-- ---- Pooja Deshmukh (Mechanical) ----
(gen_random_uuid(), u_pooja,
 'Running FEA simulation on a cantilever beam under distributed load using ANSYS 💪. The stress concentration near the fixed end matches our theoretical calculations beautifully. #FEA #Mechanical #ANSYS #Simulation',
 ARRAY['FEA','Mechanical','ANSYS','Simulation','StructuralAnalysis'],
 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&auto=format&fit=crop',
 now() - interval '7 days', now() - interval '7 days'),

(gen_random_uuid(), u_pooja,
 'Studied heat exchanger design today — shell-and-tube vs plate type trade-offs are fascinating! 🌡️ The LMTD method makes so much more sense when you visualize the temperature profiles. #Mechanical #ThermalEngineering #HeatTransfer',
 ARRAY['Mechanical','ThermalEngineering','HeatTransfer','ThermodynamicsCS'],
 'https://images.unsplash.com/photo-1580894912989-0bc892f4efd0?w=800&auto=format&fit=crop',
 now() - interval '3 hours', now() - interval '3 hours'),

-- ---- Dr. Anil Kumar (Computer Engineering) ----
(gen_random_uuid(), u_anil,
 'Reminder: OS laboratory submissions are due this Friday midnight! 📋 Your process scheduling simulation must implement all four algorithms: FCFS, SJF, Round Robin, and Priority. Please test edge cases thoroughly. #ComputerEngineering #OperatingSystems #Lab',
 ARRAY['ComputerEngineering','OperatingSystems','Lab','Academics'],
 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop',
 now() - interval '1 day', now() - interval '1 day'),

(gen_random_uuid(), u_anil,
 'Published a new paper on "Adaptive Cache Replacement Policies for Non-Uniform Memory Access in Modern Multi-core Systems" — available on arXiv! 📄 Proud of my research team for this great work. #Research #ComputerEngineering #OperatingSystems #Academia',
 ARRAY['Research','ComputerEngineering','OperatingSystems','Academia','Cache'],
 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop',
 now() - interval '3 days', now() - interval '3 days'),

-- ---- Dr. Meera Iyer (Information Technology) ----
(gen_random_uuid(), u_meera,
 'Excited to announce: Our IT dept is launching a 3-day workshop on Cloud Computing with AWS & Azure next month! ☁️ Students will get hands-on experience with EC2, S3, Lambda and more. Registration opens Monday. #IT #CloudComputing #AWS #Azure',
 ARRAY['IT','CloudComputing','AWS','Azure','Workshop'],
 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop',
 now() - interval '2 days', now() - interval '2 days'),

(gen_random_uuid(), u_meera,
 'Database Systems mid-sem results are out on the portal! 📊 Overall average was 68%. If anyone needs to discuss their paper or improve their understanding of query optimization, my office hours are Wednesday 2-4 PM. #IT #Database #Academics',
 ARRAY['IT','Database','QueryOptimization','Academics'],
 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop',
 now() - interval '12 hours', now() - interval '12 hours'),

-- ---- Dr. Rajesh Gupta (Mechanical) ----
(gen_random_uuid(), u_rajesh,
 '⚙️ The Mechanical department is proud to unveil our new CNC Machining Centre and 3D Metal Printer! Both are now available for student projects with proper safety briefing. Book slots through the department office. #Mechanical #CNC #3DPrinting #Lab',
 ARRAY['Mechanical','CNC','3DPrinting','Lab','Equipment'],
 'https://images.unsplash.com/photo-1565514158740-064f33bd6b11?w=800&auto=format&fit=crop',
 now() - interval '4 days', now() - interval '4 days'),

(gen_random_uuid(), u_rajesh,
 'Guest lecture today by Dr. Pradeep Menon from IISc on "Advances in Additive Manufacturing for Aerospace Components" 🚀. Fascinating insight into topology optimization techniques. Notes will be shared on the portal. #Mechanical #AdditiveManufacturing #Aerospace',
 ARRAY['Mechanical','AdditiveManufacturing','Aerospace','GuestLecture'],
 'https://images.unsplash.com/photo-1517976384346-3136801d605d?w=800&auto=format&fit=crop',
 now() - interval '5 hours', now() - interval '5 hours'),

-- ---- Dr. Sunita Patil (Electronics) ----
(gen_random_uuid(), u_sunita,
 'VLSI Design lab: Please make sure your Cadence Virtuoso installations are working before Thursday class 💻. We will be starting the layout design of a CMOS inverter — bring your schematics from the previous session. #Electronics #VLSI #CMOS #Lab',
 ARRAY['Electronics','VLSI','CMOS','Cadence','Lab'],
 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop',
 now() - interval '1 day 8 hours', now() - interval '1 day 8 hours'),

(gen_random_uuid(), u_sunita,
 'Delighted to share that our college Electronics team won the Best Paper Award at IEEE ISCAS 2026 for research on "Low-Power Neuromorphic Computing Architectures"! 🏆 Congratulations to the entire team. #Electronics #IEEE #Research #Neuromorphic',
 ARRAY['Electronics','IEEE','Research','Neuromorphic','Award'],
 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&auto=format&fit=crop',
 now() - interval '6 days', now() - interval '6 days'),

-- ---- Dr. Vivek Sharma (Civil) ----
(gen_random_uuid(), u_vivek,
 '🏗️ Structural Analysis assignment: Model a simple truss bridge in STAAD.Pro and submit the reaction forces, member forces, and deflection diagrams by Friday. This will count towards your continuous assessment. #Civil #StructuralEngineering #STAAD',
 ARRAY['Civil','StructuralEngineering','STAAD','Assignments'],
 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&auto=format&fit=crop',
 now() - interval '2 days', now() - interval '2 days'),

(gen_random_uuid(), u_vivek,
 'Attended a national seminar on "Climate Resilient Urban Infrastructure" in Mumbai this week 🌆. The case studies on flood-resistant design for Mumbai and Chennai were eye-opening. Will post detailed notes soon. #Civil #UrbanPlanning #ClimateResilience',
 ARRAY['Civil','UrbanPlanning','ClimateResilience','Infrastructure'],
 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&auto=format&fit=crop',
 now() - interval '9 hours', now() - interval '9 hours')

ON CONFLICT (id) DO NOTHING;
END $$;

-- Insert featured communities
INSERT INTO public.communities (name, description, icon, member_count)
SELECT name, description, icon, member_count
FROM (
    VALUES 
    ('Sports Community', 'A place where sports enthusiasts discuss matches, training tips, fitness routines, and upcoming tournaments.', 'sports', 0),
    ('Communication Community', 'A community focused on public speaking, networking, communication skills, debates, and professional interaction.', 'tech', 0),
    ('Full-Stack Developers', 'A hub for developers working with frontend and backend technologies like React, Node.js, databases, and cloud platforms.', 'tech', 0),
    ('Electronics Community', 'A space for electronics enthusiasts discussing circuits, embedded systems, IoT, and hardware projects.', 'tech', 0),
    ('Surgeons & Medical', 'A professional community for surgeons and medical experts to share research, medical discussions, and surgical innovations.', 'cultural', 0)
) AS t(name, description, icon, member_count)
WHERE NOT EXISTS (
    SELECT 1 FROM public.communities c WHERE c.name = t.name
);

-- ============================================================
-- 5. PUBLIC ACCESS POLICIES (RLS)
-- Allow non-logged-in users (anon) to see the demo data
-- ============================================================

DO $$
BEGIN
    -- Posts public read
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'posts' AND policyname = 'Posts are viewable by everyone'
    ) THEN
        CREATE POLICY "Posts are viewable by everyone" ON public.posts
        FOR SELECT TO anon USING (true);
    END IF;

    -- Profiles public read
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'profiles' AND policyname = 'Profiles are viewable by everyone'
    ) THEN
        CREATE POLICY "Profiles are viewable by everyone" ON public.profiles
        FOR SELECT TO anon USING (true);
    END IF;

    -- Communities public read
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'communities' AND policyname = 'Communities are viewable by everyone'
    ) THEN
        CREATE POLICY "Communities are viewable by everyone" ON public.communities
        FOR SELECT TO anon USING (true);
    END IF;
END $$;
