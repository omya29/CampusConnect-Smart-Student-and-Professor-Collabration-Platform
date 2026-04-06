import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://wslnopaxsgzolnhkagbe.supabase.co';
const ANON_KEY = 'sb_publishable_VDigyjv4kFY6PfXOtj5zWA_QSFgdrWb';

const supabase = createClient(SUPABASE_URL, ANON_KEY);

async function check() {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .order("is_announcement", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(20);
      
    console.log("Error:", error);
    console.log("Data length:", data?.length);
    if(data) console.log("First post:", JSON.stringify(data[0]));
}

check();
