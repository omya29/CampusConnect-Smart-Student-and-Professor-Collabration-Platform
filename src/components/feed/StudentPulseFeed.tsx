import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Tables } from "@/integrations/supabase/types";
import { PostCard } from "./PostCard";
import { SkeletonPost } from "./SkeletonPost";
import { Loader2, Zap, TrendingUp } from "lucide-react";

type Profile = Tables<"profiles">;
type PostRow = Tables<"posts">;

interface Post extends PostRow {
  profiles: Profile | null;
}

export function StudentPulseFeed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"latest" | "trending">("latest");

  useEffect(() => {
    fetchPosts();
  }, [filter]);

  const fetchPosts = async () => {
    setLoading(true);
    const { data: postsData, error: postsError } = await supabase
      .from("posts")
      .select("*")
      .order(filter === "latest" ? "created_at" : "likes_count", { ascending: false })
      .limit(20);

    if (postsError) {
      console.error("Error fetching posts:", postsError);
      setLoading(false);
      return;
    }

    const userIds = [...new Set(postsData.map((p) => p.user_id))];
    const { data: profilesData } = await supabase
      .from("profiles")
      .select("*")
      .in("id", userIds);

    const profilesMap = new Map(profilesData?.map((p) => [p.id, p]) || []);
    const postsWithProfiles: Post[] = postsData.map((post) => ({
      ...post,
      profiles: profilesMap.get(post.user_id) || null,
    }));

    setPosts(postsWithProfiles);
    setLoading(false);
  };

  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      {/* Page Header */}
      <div style={{ marginBottom: "24px" }}>
        <h2
          style={{
            fontSize: "22px",
            fontWeight: 800,
            color: "#1e1e2e",
            marginBottom: "4px",
            letterSpacing: "-0.3px",
          }}
        >
          Student Pulse 📡
        </h2>
        <p style={{ fontSize: "14px", color: "#8b8fa8", fontWeight: 400 }}>
          What's happening on campus today
        </p>
      </div>

      {/* Filter Tabs */}
      <div
        style={{
          display: "inline-flex",
          gap: "4px",
          background: "#f1f3fb",
          borderRadius: "999px",
          padding: "4px",
          marginBottom: "24px",
          border: "1.5px solid rgba(99,102,241,0.10)",
        }}
      >
        {(["latest", "trending"] as const).map((tab) => {
          const active = filter === tab;
          return (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "7px 18px",
                borderRadius: "999px",
                border: "none",
                background: active
                  ? "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)"
                  : "transparent",
                color: active ? "white" : "#6b7280",
                fontWeight: active ? 700 : 500,
                fontSize: "13px",
                cursor: "pointer",
                transition: "all 0.2s",
                boxShadow: active ? "0 2px 8px rgba(99,102,241,0.30)" : "none",
              }}
            >
              {tab === "latest" ? (
                <Zap size={13} strokeWidth={2.5} />
              ) : (
                <TrendingUp size={13} strokeWidth={2.5} />
              )}
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          );
        })}
      </div>

      {/* Posts */}
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "48px 0" }}>
          <Loader2
            style={{ animation: "spin 1s linear infinite" }}
            size={32}
            color="#6366F1"
          />
        </div>
      ) : posts.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "48px 24px",
            background: "white",
            borderRadius: "16px",
            boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
          }}
        >
          <p style={{ color: "#9ca3af", fontSize: "15px" }}>
            No posts yet. Be the first to share something! 🚀
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onUpdate={fetchPosts} />
          ))}
          {/* Ghost skeleton post to imply more content */}
          <SkeletonPost />
        </div>
      )}
    </div>
  );
}
