import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://wslnopaxsgzolnhkagbe.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_VDigyjv4kFY6PfXOtj5zWA_QSFgdrWb';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkData() {
  const { data: posts, error: postErr } = await supabase.from('posts').select('id, content').limit(3);
  const { data: profiles, error: profErr } = await supabase.from('profiles').select('id, full_name, role').limit(3);
  
  if (postErr) {
    console.error("Posts Error:", postErr.message);
  } else {
    console.log("Posts Data:", posts?.length, "posts found", posts);
  }

  if (profErr) {
    console.error("Profiles Error:", profErr.message);
  } else {
    console.log("Profiles Data:", profiles?.length, "profiles found", profiles);
  }
}

checkData();
