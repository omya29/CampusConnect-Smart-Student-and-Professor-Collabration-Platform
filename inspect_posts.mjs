import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://wslnopaxsgzolnhkagbe.supabase.co';
const ANON_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_VDigyjv4kFY6PfXOtj5zWA_QSFgdrWb';

const supabase = createClient(SUPABASE_URL, ANON_KEY);

const u_amit = '11111111-0003-0003-0003-000000000003';
const u_neha = '11111111-0006-0006-0006-000000000006';
const u_pooja = '11111111-0010-0010-0010-000000000010';

async function fixPosts() {
  const { data: posts, error } = await supabase
    .from('posts')
    .select('id, user_id, content')
    .in('user_id', [u_amit, u_neha, u_pooja]);
    
  console.log("ALL posts for the 3 users:");
  console.log(posts);

  // Set the images for these specific user's posts to reliable working placeholder URLs 
  // since the unsplash ones seem to be broken "lost its image". Let's use reliable Picsum images.

  console.log("Updating to reliable image URLs...");
  await supabase.from('posts').update({ image_url: 'https://picsum.photos/seed/cnc/800/600' })
    .ilike('content', '%CNC machining%');
    
  await supabase.from('posts').update({ image_url: 'https://picsum.photos/seed/fea/800/600' })
    .ilike('content', '%FEA simulation%');
    
  await supabase.from('posts').update({ image_url: 'https://picsum.photos/seed/beam/800/600' })
    .like('content', '%cantilever beam%');
}

fixPosts();
