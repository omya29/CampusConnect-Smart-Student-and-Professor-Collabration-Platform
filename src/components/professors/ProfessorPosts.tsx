import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Clock } from "lucide-react";
import { formatDistanceToNow, parseISO } from "date-fns";

interface ProfessorPost {
  id: string;
  content: string;
  hashtags: string[] | null;
  image_url: string | null;
  created_at: string;
  user_id: string;
  profiles: {
    full_name: string;
    avatar_url: string | null;
    subject: string | null;
  } | null;
}

const subjectColors: Record<string, string> = {
  "DSBDA": "bg-violet-500/10 text-violet-600 border-violet-200",
  "Cloud Computing": "bg-sky-500/10 text-sky-600 border-sky-200",
  "Web Technology": "bg-emerald-500/10 text-emerald-600 border-emerald-200",
};

export function ProfessorPosts() {
  const [posts, setPosts] = useState<ProfessorPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfessorPosts();
  }, []);

  const fetchProfessorPosts = async () => {
    const { data: professors } = await supabase
      .from("profiles")
      .select("id, full_name, avatar_url, subject")
      .eq("role", "professor")
      .in("full_name", ["Geeta Ghodke", "Sanchita Panmand", "Rani Borhade"]);

    if (!professors || professors.length === 0) {
      setLoading(false);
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
        user_id
      `)
      .in("user_id", professorIds)
      .order("created_at", { ascending: false });

    if (!error && data) {
      // Map the profile data into each post
      const postsWithProfiles = data.map((post) => {
        const prof = professors.find((p) => p.id === post.user_id) || null;
        return {
          ...post,
          profiles: prof,
        };
      });
      setPosts(postsWithProfiles as unknown as ProfessorPost[]);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (posts.length === 0) return null;

  return (
    <div className="space-y-4">
      {posts.map((post) => {
        const professor = post.profiles;
        const initials = professor?.full_name
          ? professor.full_name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
          : "??";
        const subject = professor?.subject || "";
        const subjectColor =
          subjectColors[subject] ?? "bg-primary/10 text-primary border-primary/20";

        return (
          <Card
            key={post.id}
            className="border border-border/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200"
          >
            <CardContent className="p-5">
              {/* Header */}
              <div className="flex items-start gap-3 mb-3">
                <Avatar className="w-10 h-10 border-2 border-background shadow-sm flex-shrink-0">
                  <AvatarImage
                    src={professor?.avatar_url || undefined}
                    alt={professor?.full_name}
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-gradient-to-br from-violet-500 to-pink-500 text-white text-sm font-bold">
                    {initials}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm">{professor?.full_name}</span>
                    {subject && (
                      <Badge variant="outline" className={`text-[10px] px-2 py-0.5 font-semibold ${subjectColor}`}>
                        {subject}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                    <Clock className="w-3 h-3" />
                    <span>
                      {formatDistanceToNow(parseISO(post.created_at), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Content */}
              <p className="text-sm text-foreground/90 leading-relaxed line-clamp-3">
                {post.content}
              </p>

              {/* Image */}
              {post.image_url && (
                <div className="mt-3 rounded-lg overflow-hidden">
                  <img
                    src={post.image_url}
                    alt="Post visual"
                    className="w-full h-40 object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}

              {/* Hashtags */}
              {post.hashtags && post.hashtags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {post.hashtags.slice(0, 4).map((tag) => (
                    <span key={tag} className="text-xs text-primary font-medium hover:underline cursor-pointer">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
