import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://wslnopaxsgzolnhkagbe.supabase.co';
const ANON_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_VDigyjv4kFY6PfXOtj5zWA_QSFgdrWb';

const supabase = createClient(SUPABASE_URL, ANON_KEY);

const u_amit = '11111111-0003-0003-0003-000000000003';
const u_neha = '11111111-0006-0006-0006-000000000006';
const u_pooja = '11111111-0010-0010-0010-000000000010';

async function deleteDuplicates() {
  console.log("Looking up duplicates...");
  
  for (const userId of [u_amit, u_neha, u_pooja]) {
    const { data: posts, error } = await supabase
      .from('posts')
      .select('id, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
      
    if (error) {
      console.error(`Error fetching posts for user ${userId}:`, error.message);
      continue;
    }
    
    if (posts && posts.length > 1) {
      // Keep the first one (most recent), delete the rest
      const idsToDelete = posts.slice(1).map(p => p.id);
      console.log(`Found ${posts.length} posts for user ${userId}. Deleting ${idsToDelete.length} duplicates...`);
      
      const { error: delErr } = await supabase
        .from('posts')
        .delete()
        .in('id', idsToDelete);
        
      if (delErr) {
        console.error(`Error deleting duplicates for user ${userId}:`, delErr.message);
      } else {
        console.log(`✅ Successfully deleted duplicates for user ${userId}`);
      }
    } else {
      console.log(`No duplicates found for user ${userId} (Total posts: ${posts?.length || 0})`);
    }
  }
}

deleteDuplicates();
