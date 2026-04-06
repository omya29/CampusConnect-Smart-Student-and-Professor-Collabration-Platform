import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Tables } from "@/integrations/supabase/types";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  MoreHorizontal,
  BellRing,
  Star,
  Copy,
  Check,
  Send,
  UserPlus,
  BarChart2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

type Post = Tables<"posts"> & {
  profiles: Tables<"profiles"> | null;
};

interface PostCardProps {
  post: Post;
  onUpdate: () => void;
}

const departmentGradients: Record<string, { bg: string; text: string }> = {
  civil: { bg: "#fff4ed", text: "#c2410c" },
  comp: { bg: "#eef2ff", text: "#4338ca" },
  mba: { bg: "#faf5ff", text: "#7c3aed" },
  mech: { bg: "#f0fdf4", text: "#15803d" },
  entc: { bg: "#fdf4ff", text: "#c026d3" },
};

// Extracts code blocks from post content
function parseContent(content: string): { type: "text" | "code"; value: string; lang?: string }[] {
  const codeBlockRegex = /```(\w*)\n?([\s\S]*?)```/g;
  const parts: { type: "text" | "code"; value: string; lang?: string }[] = [];
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", value: content.slice(lastIndex, match.index) });
    }
    parts.push({ type: "code", value: match[2].trim(), lang: match[1] || "code" });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push({ type: "text", value: content.slice(lastIndex) });
  }

  return parts.length ? parts : [{ type: "text", value: content }];
}

// Syntax-highlighted code block
function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        background: "#0f1117",
        borderRadius: "12px",
        overflow: "hidden",
        marginTop: "14px",
        boxShadow: "0 4px 16px rgba(0,0,0,0.20)",
      }}
    >
      {/* Code header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "8px 14px",
          background: "#1a1d2e",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {/* Traffic light dots */}
          <div style={{ display: "flex", gap: "5px" }}>
            <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#FF5F57", display: "inline-block" }} />
            <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#FFBD2E", display: "inline-block" }} />
            <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#28C840", display: "inline-block" }} />
          </div>
          <span style={{ fontSize: "11px", color: "#6b7280", fontWeight: 500 }}>
            {lang || "code"}
          </span>
        </div>
        <button
          onClick={handleCopy}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "5px",
            background: "rgba(255,255,255,0.07)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "6px",
            padding: "3px 10px",
            color: copied ? "#22C55E" : "#9ca3af",
            fontSize: "11px",
            fontWeight: 500,
            cursor: "pointer",
            transition: "all 0.15s",
          }}
        >
          {copied ? <Check size={11} /> : <Copy size={11} />}
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      {/* Code body */}
      <pre
        style={{
          padding: "14px 16px",
          margin: 0,
          overflowX: "auto",
          fontSize: "12.5px",
          lineHeight: "1.65",
          color: "#e2e8f0",
          fontFamily: '"Fira Code", "Cascadia Code", monospace',
        }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function PostCard({ post, onUpdate }: PostCardProps) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [likeLoading, setLikeLoading] = useState(false);
  const [showComment, setShowComment] = useState(false);
  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    if (user) checkIfLiked();
  }, [user, post.id]);

  const checkIfLiked = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("likes")
      .select("id")
      .eq("post_id", post.id)
      .eq("user_id", user.id)
      .maybeSingle();
    setLiked(!!data);
  };

  const handleLike = async () => {
    if (!user || likeLoading) return;
    setLikeLoading(true);
    if (liked) {
      await supabase.from("likes").delete().eq("post_id", post.id).eq("user_id", user.id);
      setLiked(false);
      setLikesCount((prev) => prev - 1);
    } else {
      await supabase.from("likes").insert({ post_id: post.id, user_id: user.id });
      setLiked(true);
      setLikesCount((prev) => prev + 1);
    }
    setLikeLoading(false);
  };

  const handleDelete = async () => {
    if (!user || post.user_id !== user.id) return;
    const { error } = await supabase.from("posts").delete().eq("id", post.id);
    if (error) toast.error("Failed to delete post");
    else {
      toast.success("Post deleted");
      onUpdate();
    }
  };

  const handleSendComment = () => {
    if (commentText.trim()) {
      toast.success("Comment posted!");
      setCommentText("");
    }
  };

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const profile = post.profiles;
  const isProfessor = (profile as any)?.role === "professor";
  const deptStyle = profile?.department
    ? departmentGradients[profile.department] || { bg: "#f3f4f6", text: "#374151" }
    : null;

  const contentParts = parseContent(post.content || "");

  return (
    <div
      className="post-card"
      style={{
        background: "#ffffff",
        borderRadius: "16px",
        boxShadow: post.is_announcement
          ? "0 0 0 2px rgba(99,102,241,0.25), 0 1px 3px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)"
          : "0 1px 3px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
        transition: "transform 0.2s, box-shadow 0.2s",
        overflow: "hidden",
      }}
    >
      {/* Announcement Banner */}
      {post.is_announcement && (
        <div
          style={{
            background: "linear-gradient(90deg, #eef2ff, #faf5ff)",
            borderBottom: "1px solid rgba(99,102,241,0.15)",
            padding: "8px 20px",
            display: "flex",
            alignItems: "center",
            gap: "7px",
            fontSize: "11px",
            fontWeight: 700,
            color: "#6366F1",
            letterSpacing: "0.05em",
          }}
        >
          <BellRing size={13} />
          IMPORTANT ANNOUNCEMENT
        </div>
      )}

      <div style={{ padding: "20px 24px 0" }}>
        {/* Author Row */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            marginBottom: "14px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {/* Avatar */}
            <Link to={`/profile/${post.user_id}`} style={{ textDecoration: "none" }}>
              <div style={{ position: "relative" }}>
                <Avatar
                  style={{
                    width: "42px",
                    height: "42px",
                    border: isProfessor
                      ? "2.5px solid #6366F1"
                      : "2px solid rgba(99,102,241,0.15)",
                    transition: "border-color 0.2s",
                  }}
                >
                  <AvatarImage src={profile?.avatar_url || undefined} />
                  <AvatarFallback
                    style={{
                      background: isProfessor
                        ? "linear-gradient(135deg, #6366F1, #8B5CF6)"
                        : "linear-gradient(135deg, #93c5fd, #6366F1)",
                      color: "white",
                      fontWeight: 700,
                      fontSize: "14px",
                    }}
                  >
                    {profile?.full_name ? getInitials(profile.full_name) : "U"}
                  </AvatarFallback>
                </Avatar>
              </div>
            </Link>

            {/* Name + Badges */}
            <div>
              <div
                style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}
              >
                <Link
                  to={`/profile/${post.user_id}`}
                  style={{
                    fontWeight: 700,
                    fontSize: "15px",
                    color: "#1e1e2e",
                    textDecoration: "none",
                    transition: "color 0.15s",
                  }}
                  className="post-author-link"
                >
                  {profile?.full_name || "Anonymous"}
                </Link>

                {/* Professor badge */}
                {isProfessor && (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      background: "linear-gradient(135deg, #eef2ff, #ddd6fe)",
                      color: "#6366F1",
                      borderRadius: "999px",
                      padding: "2px 8px",
                      fontSize: "10px",
                      fontWeight: 700,
                      letterSpacing: "0.03em",
                      border: "1px solid rgba(99,102,241,0.2)",
                    }}
                  >
                    <Star size={9} fill="#6366F1" color="#6366F1" />
                    Professor
                  </span>
                )}

                {/* Department tag */}
                {deptStyle && (
                  <span
                    style={{
                      background: deptStyle.bg,
                      color: deptStyle.text,
                      borderRadius: "999px",
                      padding: "2px 8px",
                      fontSize: "10px",
                      fontWeight: 600,
                    }}
                  >
                    {profile?.department?.toUpperCase()} {profile?.year ? `• ${profile.year}` : ""}
                  </span>
                )}
              </div>

              <p style={{ fontSize: "11px", color: "#9ca3af", marginTop: "2px" }}>
                {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
              </p>
            </div>
          </div>

          {/* Right side: Follow + Menu */}
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            {user?.id !== post.user_id && (
              <button
                style={{
                  height: "30px",
                  padding: "0 12px",
                  borderRadius: "999px",
                  border: "1.5px solid rgba(99,102,241,0.30)",
                  background: "transparent",
                  color: "#6366F1",
                  fontSize: "11px",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  transition: "all 0.15s",
                }}
                className="follow-btn-post"
              >
                <UserPlus size={11} strokeWidth={2.5} />
                Follow
              </button>
            )}

            {user?.id === post.user_id && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "8px",
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#9ca3af",
                      transition: "background 0.15s",
                    }}
                    className="more-btn"
                  >
                    <MoreHorizontal size={18} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={handleDelete}
                    className="text-destructive focus:text-destructive"
                  >
                    Delete post
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {/* Post Body */}
        <div style={{ marginBottom: "16px" }}>
          {contentParts.map((part, i) =>
            part.type === "code" ? (
              <CodeBlock key={i} code={part.value} lang={part.lang || "code"} />
            ) : (
              <p
                key={i}
                style={{
                  fontSize: "14px",
                  color: "#374151",
                  lineHeight: 1.7,
                  whiteSpace: "pre-wrap",
                }}
              >
                {part.value}
              </p>
            )
          )}
        </div>

        {/* Post Image */}
        {(post as any).image_url && (
          <img
            src={(post as any).image_url}
            alt="Post image"
            style={{
              borderRadius: "12px",
              maxHeight: "320px",
              width: "100%",
              objectFit: "cover",
              marginBottom: "14px",
            }}
            loading="lazy"
          />
        )}

        {/* Hashtag Chips */}
        {post.hashtags && post.hashtags.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "16px" }}>
            {post.hashtags.map((tag, index) => (
              <span
                key={index}
                style={{
                  background: "#eef2ff",
                  color: "#6366F1",
                  borderRadius: "999px",
                  padding: "4px 12px",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "background 0.15s",
                  border: "1px solid rgba(99,102,241,0.15)",
                }}
                className="hashtag-chip"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Poll */}
        {post.is_poll && post.poll_question && (
          <PostPoll postId={post.id} question={post.poll_question} />
        )}
      </div>

      {/* Engagement Row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "4px",
          padding: "12px 20px",
          borderTop: "1px solid #f3f4f6",
          marginTop: "4px",
        }}
      >
        {/* Heart */}
        <button
          onClick={handleLike}
          disabled={likeLoading}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 12px",
            borderRadius: "8px",
            border: "none",
            background: liked ? "#fef2f2" : "transparent",
            color: liked ? "#EF4444" : "#6b7280",
            fontSize: "13px",
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.15s",
          }}
          className="engage-btn"
        >
          <Heart
            size={16}
            strokeWidth={2}
            fill={liked ? "#EF4444" : "none"}
            color={liked ? "#EF4444" : "#6b7280"}
          />
          {likesCount}
        </button>

        {/* Comment */}
        <button
          onClick={() => setShowComment((v) => !v)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 12px",
            borderRadius: "8px",
            border: "none",
            background: showComment ? "#eef2ff" : "transparent",
            color: showComment ? "#6366F1" : "#6b7280",
            fontSize: "13px",
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.15s",
          }}
          className="engage-btn"
        >
          <MessageCircle size={16} strokeWidth={2} />
          {post.comments_count}
        </button>

        {/* Bookmark */}
        <button
          onClick={() => setBookmarked((v) => !v)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 12px",
            borderRadius: "8px",
            border: "none",
            background: bookmarked ? "#eef2ff" : "transparent",
            color: bookmarked ? "#6366F1" : "#6b7280",
            fontSize: "13px",
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.15s",
          }}
          className="engage-btn"
        >
          <Bookmark size={16} strokeWidth={2} fill={bookmarked ? "#6366F1" : "none"} />
        </button>

        {/* Share */}
        <button
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 12px",
            borderRadius: "8px",
            border: "none",
            background: "transparent",
            color: "#6b7280",
            fontSize: "13px",
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.15s",
          }}
          className="engage-btn"
        >
          <Share2 size={16} strokeWidth={2} />
        </button>
      </div>

      {/* Inline Comment Bar */}
      {showComment && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "0 20px 16px",
          }}
        >
          <Avatar style={{ width: "32px", height: "32px", flexShrink: 0 }}>
            <AvatarImage src={undefined} />
            <AvatarFallback
              style={{
                background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                color: "white",
                fontSize: "11px",
                fontWeight: 700,
              }}
            >
              {user?.email?.[0]?.toUpperCase() ?? "U"}
            </AvatarFallback>
          </Avatar>
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "#f1f3fb",
              borderRadius: "999px",
              padding: "0 14px 0 16px",
              height: "38px",
              border: "1.5px solid rgba(99,102,241,0.12)",
            }}
          >
            <input
              type="text"
              placeholder="Write a comment…"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendComment()}
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                background: "transparent",
                fontSize: "13px",
                color: "#1e1e2e",
              }}
            />
            <button
              onClick={handleSendComment}
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                border: "none",
                background: commentText.trim()
                  ? "linear-gradient(135deg, #6366F1, #8B5CF6)"
                  : "#e5e7eb",
                color: commentText.trim() ? "white" : "#9ca3af",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "all 0.15s",
                flexShrink: 0,
              }}
            >
              <Send size={13} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      )}

      <style>{`
        .post-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 4px 8px rgba(0,0,0,0.05), 0 16px 40px rgba(99,102,241,0.10) !important;
        }
        .post-author-link:hover { color: #6366F1 !important; }
        .engage-btn:hover { background: #f3f4f6 !important; }
        .hashtag-chip:hover { background: #ddd6fe !important; }
        .follow-btn-post:hover {
          background: #6366F1 !important;
          color: white !important;
        }
        .more-btn:hover { background: #f3f4f6 !important; }
      `}</style>
    </div>
  );
}

// Poll component (preserved from original)
function PostPoll({ postId, question }: { postId: string; question: string }) {
  const { user } = useAuth();
  const [options, setOptions] = useState<any[]>([]);
  const [votes, setVotes] = useState<any[]>([]);
  const [userVote, setUserVote] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPollData();
  }, [postId]);

  const fetchPollData = async () => {
    const { data: opts } = await supabase
      .from("poll_options")
      .select("*")
      .eq("post_id", postId)
      .order("created_at");
    const { data: vts } = await supabase
      .from("poll_votes")
      .select("*")
      .eq("post_id", postId);

    if (opts) setOptions(opts);
    if (vts) {
      setVotes(vts);
      if (user) {
        const uv = vts.find((v) => v.user_id === user.id);
        if (uv) setUserVote(uv.option_id);
      }
    }
    setLoading(false);
  };

  const handleVote = async (optionId: string) => {
    if (!user || userVote === optionId) return;
    if (userVote) {
      await supabase
        .from("poll_votes")
        .update({ option_id: optionId })
        .eq("post_id", postId)
        .eq("user_id", user.id);
    } else {
      await supabase
        .from("poll_votes")
        .insert({ post_id: postId, option_id: optionId, user_id: user.id });
    }
    fetchPollData();
  };

  if (loading) return null;
  const totalVotes = votes.length;

  return (
    <div
      style={{
        marginTop: "14px",
        padding: "16px",
        border: "1px solid rgba(99,102,241,0.15)",
        borderRadius: "12px",
        background: "#fafafe",
      }}
    >
      <h4
        style={{
          fontWeight: 700,
          fontSize: "14px",
          color: "#1e1e2e",
          marginBottom: "12px",
          display: "flex",
          alignItems: "center",
          gap: "6px",
        }}
      >
        <BarChart2 size={15} color="#6366F1" />
        {question}
      </h4>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {options.map((opt) => {
          const optionVotes = votes.filter((v) => v.option_id === opt.id).length;
          const percentage = totalVotes > 0 ? Math.round((optionVotes / totalVotes) * 100) : 0;
          const isSelected = userVote === opt.id;

          return (
            <div
              key={opt.id}
              onClick={() => handleVote(opt.id)}
              style={{
                position: "relative",
                overflow: "hidden",
                cursor: "pointer",
                padding: "10px 14px",
                borderRadius: "10px",
                border: isSelected ? "1.5px solid #6366F1" : "1.5px solid #e5e7eb",
                background: isSelected ? "#faf5ff" : "white",
                height: "44px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                transition: "all 0.15s",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(90deg, rgba(99,102,241,0.08), transparent)",
                  width: userVote ? `${percentage}%` : "0%",
                  transition: "width 0.5s ease-out",
                }}
              />
              <span style={{ position: "relative", fontWeight: 600, fontSize: "13px", color: "#1e1e2e" }}>
                {opt.option_text}
              </span>
              {userVote && (
                <span style={{ position: "relative", fontWeight: 700, fontSize: "12px", color: "#6366F1" }}>
                  {percentage}%
                </span>
              )}
            </div>
          );
        })}
      </div>
      <p style={{ fontSize: "11px", color: "#9ca3af", textAlign: "right", marginTop: "8px" }}>
        {totalVotes} vote{totalVotes !== 1 ? "s" : ""}
      </p>
    </div>
  );
}
