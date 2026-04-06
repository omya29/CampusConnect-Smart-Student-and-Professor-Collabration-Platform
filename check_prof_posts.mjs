import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://wslnopaxsgzolnhkagbe.supabase.co';
const ANON_KEY = 'sb_publishable_VDigyjv4kFY6PfXOtj5zWA_QSFgdrWb';

const supabase = createClient(SUPABASE_URL, ANON_KEY);

async function check() {
    const { data: professors } = await supabase
      .from("profiles")
      .select("id")
      .eq("role", "professor")
      .in("full_name", ["Geeta Ghodke", "Sanchita Panmand", "Rani Borhade"]);

    console.log("Professors Count:", professors?.length || 0);

    if (!professors || professors.length === 0) {
        console.log("No professors found.");
        return;
    }

    const professorIds = professors.map((p) => p.id);

    const { data, error } = await supabase
      .from("posts")
      .select(`
        id,
        content,
        hashtags,
        image_url,
        created_at,
        user_id,
        profiles (
          full_name,
          avatar_url,
          subject
        )
      `)
      .in("user_id", professorIds)
      .order("created_at", { ascending: false });

    console.log("Professors Posts Error:", error);
    console.log("Professors Posts Data Length:", data?.length);
}

check();
