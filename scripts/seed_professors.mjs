// Seed script: inserts 3 female professors, 2 events, and 3 posts
// Uses the Supabase management API to execute raw SQL (requires service_role key)
// OR uses the public REST API if FK constraints allow direct profile inserts.

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://wslnopaxsgzolnhkagbe.supabase.co';

// Try service role key first (from env), fall back to publishable key
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ANON_KEY = 'sb_publishable_VDigyjv4kFY6PfXOtj5zWA_QSFgdrWb';

if (!SERVICE_KEY) {
  console.warn('⚠️  SUPABASE_SERVICE_ROLE_KEY not set — trying with anon key (may fail for auth.users)');
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY || ANON_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const PROF_GEETA    = '33333333-0001-0001-0001-000000000001';
const PROF_SANCHITA = '33333333-0002-0002-0002-000000000002';
const PROF_RANI     = '33333333-0003-0003-0003-000000000003';

async function seed() {
  console.log('🌱 Starting professor seed...\n');

  // ------- 1. Profiles -------
  const { error: profErr } = await supabase
    .from('profiles')
    .upsert([
      {
        id:         PROF_GEETA,
        full_name:  'Geeta Ghodke',
        department: 'Computer Engineering',
        role:       'professor',
        bio:        'Data Science & Big Data Analytics expert with 10+ years. Passionate about turning raw data into meaningful insights.',
        avatar_url: '/avatars/prof_geeta.png',
        year:       '3rd Year',
        subject:    'DSBDA',
      },
      {
        id:         PROF_SANCHITA,
        full_name:  'Sanchita Panmand',
        department: 'Information Technology',
        role:       'professor',
        bio:        'Cloud Computing enthusiast and AWS Certified Educator. Helping students master scalable cloud architectures.',
        avatar_url: '/avatars/prof_sanchita.png',
        year:       '3rd Year',
        subject:    'Cloud Computing',
      },
      {
        id:         PROF_RANI,
        full_name:  'Rani Borhade',
        department: 'Information Technology',
        role:       'professor',
        bio:        'Full-stack web developer turned educator. Teaching modern web technologies with a love for clean code.',
        avatar_url: '/avatars/prof_rani.png',
        year:       '3rd Year',
        subject:    'Web Technology',
      },
    ], { onConflict: 'id' });

  if (profErr) {
    console.error('❌ Profiles insert failed:', profErr.message);
    console.log('\n💡 Tip: This usually means profiles.id must match auth.users.id.');
    console.log('   Add SUPABASE_SERVICE_ROLE_KEY to .env and re-run this script,');
    console.log('   or run supabase/migrations/20260403000000_seed_professors_events.sql');
    console.log('   directly in the Supabase Dashboard SQL Editor.\n');
    process.exit(1);
  }
  console.log('✅ Profiles upserted (3 professors)');

  // ------- 2. User Roles -------
  const { error: rolesErr } = await supabase
    .from('user_roles')
    .upsert([
      { user_id: PROF_GEETA,    role: 'professor' },
      { user_id: PROF_SANCHITA, role: 'professor' },
      { user_id: PROF_RANI,     role: 'professor' },
    ], { onConflict: 'user_id,role' });

  if (rolesErr) console.warn('⚠️  user_roles upsert:', rolesErr.message);
  else console.log('✅ User roles set');

  // ------- 3. Events -------
  const { error: evtErr } = await supabase
    .from('events')
    .upsert([
      {
        id:          'eeeeeeee-0001-0001-0001-000000000001',
        title:       '🔗 Blockchain Technology Workshop',
        description: 'Introduction to blockchain, smart contracts, and real-world applications. Learn how distributed ledgers are transforming finance, supply chains, and identity management. Hands-on demo included.',
        event_date:  '2026-04-20',
        event_type:  'academic',
        location:    'Seminar Hall A, Block 2',
        start_time:  '10:00:00',
        end_time:    '13:00:00',
        created_by:  PROF_GEETA,
      },
      {
        id:          'eeeeeeee-0002-0002-0002-000000000002',
        title:       '🌐 Web Technology Seminar',
        description: 'Modern web development trends, frameworks, and best practices. Explore React, Next.js, Tailwind CSS, and full-stack deployment strategies used in industry today.',
        event_date:  '2026-04-29',
        event_type:  'academic',
        location:    'Seminar Hall B, Block 3',
        start_time:  '14:00:00',
        end_time:    '17:00:00',
        created_by:  PROF_RANI,
      },
    ], { onConflict: 'id' });

  if (evtErr) console.error('❌ Events insert failed:', evtErr.message);
  else console.log('✅ Events inserted (Blockchain + Web Tech)');

  // ------- 4. Posts -------
  const now = new Date();
  const h5  = new Date(now.getTime() - 5  * 3600000).toISOString();
  const h2  = new Date(now.getTime() - 2  * 3600000).toISOString();
  const h1  = new Date(now.getTime() - 1  * 3600000).toISOString();

  const { error: postErr } = await supabase
    .from('posts')
    .upsert([
      {
        id:        'pppppppp-0001-0001-0001-000000000001',
        user_id:   PROF_GEETA,
        content:   "📊 Big Data is not just about size — it's about insights! In today's DSBDA class we explored the 5 V's: Volume, Velocity, Variety, Veracity, and Value. Remember: raw data is potential; processed data is power. Keep experimenting with Hadoop and Spark, 3rd year students! 🚀 #DSBDA #BigData #DataScience #MachineLearning",
        hashtags:  ['DSBDA','BigData','DataScience','MachineLearning','Analytics'],
        image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop',
        created_at: h5,
        updated_at: h5,
      },
      {
        id:        'pppppppp-0002-0002-0002-000000000002',
        user_id:   PROF_SANCHITA,
        content:   '☁️ Cloud Computing tip of the day: Always choose the right service model! IaaS gives you full control, PaaS handles infrastructure so you focus on code, and SaaS is ready to use. Great session with 3rd year IT today on AWS EC2 and S3 bucket policies. Practice on the free tier! #CloudComputing #AWS #Scalability #DevOps',
        hashtags:  ['CloudComputing','AWS','IaaS','PaaS','SaaS','DevOps'],
        image_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop',
        created_at: h2,
        updated_at: h2,
      },
      {
        id:        'pppppppp-0003-0003-0003-000000000003',
        user_id:   PROF_RANI,
        content:   "🌐 JavaScript tip: Master the Event Loop before diving into frameworks! Understanding asynchronous programming — callbacks, promises, and async/await — is what separates great developers from good ones. Today's Web Technology lab focused on building a REST API with Node.js + Express. Try it yourself! #WebTechnology #JavaScript #NodeJS #FullStack",
        hashtags:  ['WebTechnology','JavaScript','NodeJS','React','FullStack','HTML','CSS'],
        image_url: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800&auto=format&fit=crop',
        created_at: h1,
        updated_at: h1,
      },
    ], { onConflict: 'id' });

  if (postErr) console.error('❌ Posts insert failed:', postErr.message);
  else console.log('✅ Posts inserted (3 professor posts)');

  console.log('\n🎉 Seed complete! Visit /professors to see the data.');
}

seed().catch(console.error);
