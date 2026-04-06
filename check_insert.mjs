import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://wslnopaxsgzolnhkagbe.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_VDigyjv4kFY6PfXOtj5zWA_QSFgdrWb';

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkData() {
  // Let's try inserting a post directly to see the error message
  const u_rahul = '11111111-0001-0001-0001-000000000001';
  
  const { data, error } = await supabase.from('posts').insert({
    user_id: u_rahul,
    content: "Testing insert programmatically to see error",
    hashtags: ['test'],
    image_url: null
  }).select();
  
  console.log("Insert Attempt Error:", error);
  console.log("Insert Attempt Data:", data);
}

checkData();
