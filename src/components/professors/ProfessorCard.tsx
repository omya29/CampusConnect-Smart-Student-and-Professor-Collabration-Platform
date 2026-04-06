import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Zap, Star, MessageCircle, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Professor {
  id: string;
  full_name: string;
  subject: string | null;
  year: string | null;
  bio: string | null;
  avatar_url: string | null;
  department: string | null;
  followers_count?: number;
  following_count?: number;
}

// ── Per-subject neon theme ─────────────────────────────────────────────────────
const SUBJECT_CONFIG: Record<string, { neon: string; gradient: string; topics: string[] }> = {
  "Web Technology": {
    neon: "#10B981",
    gradient: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
    topics: ["JavaScript", "React", "Node.js", "REST APIs"],
  },
  "Cloud Computing": {
    neon: "#0EA5E9",
    gradient: "linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%)",
    topics: ["AWS", "Docker", "Kubernetes", "DevOps"],
  },
  DSBDA: {
    neon: "#A78BFA",
    gradient: "linear-gradient(135deg, #A78BFA 0%, #7C3AED 100%)",
    topics: ["Python", "ML", "Big Data", "Analytics"],
  },
};

const DEFAULT_CONFIG = {
  neon: "#6366F1",
  gradient: "linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)",
  topics: ["Algorithms", "Data Structures", "System Design"],
};

// hex → rgba helper
function hexRgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// ── Component ─────────────────────────────────────────────────────────────────
export function ProfessorCard({ professor }: { professor: Professor }) {
  const [hovered, setHovered] = useState(false);
  const navigate = useNavigate();

  // Fetch real post count
  const [postCount, setPostCount] = useState<number>(0);
  useEffect(() => {
    const fetchPostCount = async () => {
      // @ts-ignore - Bypass deep type instantiation error on Supabase head count queries
      const { count } = await supabase
        .from("posts")
        .select("id", { count: "exact", head: true })
        .eq("author_id", professor.id);
      if (count !== null) setPostCount(count);
    };
    fetchPostCount();
  }, [professor.id]);

  const cfg =
    (professor.subject && SUBJECT_CONFIG[professor.subject]) || DEFAULT_CONFIG;
  const { neon, gradient, topics } = cfg;
  const n = (a: number) => hexRgba(neon, a);

  const initials = professor.full_name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <>
      <style>{`
        @keyframes neon-pulse-${initials} {
          0%   { box-shadow: 0 0 0 0   ${n(0.75)}, 0 4px 12px rgba(0,0,0,0.18); }
          70%  { box-shadow: 0 0 0 8px ${n(0)},    0 4px 12px rgba(0,0,0,0.18); }
          100% { box-shadow: 0 0 0 0   ${n(0)},    0 4px 12px rgba(0,0,0,0.18); }
        }
        @keyframes shimmer-sweep {
          0%   { transform: translateX(-120%) skewX(-15deg); }
          100% { transform: translateX(220%)  skewX(-15deg); }
        }
      `}</style>

      {/* ── Card shell ────────────────────────────────────────────────── */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`View ${professor.full_name}'s profile`}
        onClick={() => navigate(`/profile/${professor.id}`)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          width: "240px",
          minHeight: "360px", // Keeps size constant before/after hover
          borderRadius: "22px",
          overflow: "hidden",
          cursor: "pointer",
          position: "relative",
          userSelect: "none",
          display: "flex",
          flexDirection: "column",
          /* Dynamic properties */
          background: hovered ? "rgba(10, 25, 20, 0.82)" : "#ffffff",
          backdropFilter: hovered ? "blur(20px) saturate(1.8)" : "none",
          WebkitBackdropFilter: hovered ? "blur(20px) saturate(1.8)" : "none",
          border: hovered
            ? `1.5px solid ${n(0.27)}`
            : "2px solid transparent",
          boxShadow: hovered
            ? `0 0 0 1.5px ${n(0.33)}, 0 0 30px 4px ${n(0.20)}, 0 20px 60px rgba(0,0,0,0.50)`
            : "0 2px 8px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)",
          transform: hovered
            ? "translateY(-10px) scale(1.02)"
            : "translateY(0) scale(1)",
          transition: "all 0.4s cubic-bezier(.4,0,.2,1)",
          zIndex: hovered ? 10 : 1,
        }}
      >
        {/* ── Shimmer sweep overlay ──────────────────────────────────── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            overflow: "hidden",
            borderRadius: "22px",
            zIndex: 2,
            opacity: hovered ? 1 : 0,
            transition: "opacity 0.3s ease",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              width: "40%",
              background: "rgba(255,255,255,0.055)",
              animation: hovered
                ? "shimmer-sweep 1.8s infinite cubic-bezier(.4,0,.2,1)"
                : "none",
            }}
          />
        </div>

        {/* ── Top gradient band (90px) ───────────────────────────────── */}
        <div
          style={{
            height: "90px",
            background: gradient,
            position: "relative",
            overflow: "visible",
            flexShrink: 0,
          }}
        >
          {/* Neon light bleed on hover */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "120px",
              background: `radial-gradient(ellipse at 50% 0%, ${n(0.28)} 0%, transparent 70%)`,
              pointerEvents: "none",
              zIndex: 1,
              opacity: hovered ? 1 : 0,
              transition: "opacity 0.4s ease",
            }}
          />

          <div
            style={{
              position: "absolute",
              top: "-22px",
              right: "-22px",
              width: "84px",
              height: "84px",
              borderRadius: "50%",
              background: "rgba(255,255,255,0.10)",
              pointerEvents: "none",
            }}
          />

          <div
            style={{
              position: "absolute",
              top: "12px",
              right: "12px",
              width: "28px",
              height: "28px",
              borderRadius: "8px",
              background: "rgba(255,255,255,0.20)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 3,
            }}
          >
            <Zap size={14} color="white" fill="white" />
          </div>

          {/* ── Avatar overlapping fold ────────────────────────────── */}
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: "50%",
              transform: "translate(-50%, 50%)",
              zIndex: 5,
            }}
          >
            <div
              style={{
                width: "68px",
                height: "68px",
                borderRadius: "50%",
                background: gradient,
                border: hovered
                  ? "4px solid rgba(10,25,20,0.85)"
                  : "4px solid white",
                boxShadow: hovered
                  ? `0 0 0 2px ${neon}, 0 0 16px ${n(0.65)}`
                  : "0 6px 16px rgba(0,0,0,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                transition: "border 0.4s cubic-bezier(.4,0,.2,1), box-shadow 0.4s cubic-bezier(.4,0,.2,1)",
                animation: hovered
                  ? `neon-pulse-${initials} 1.6s ease-out infinite`
                  : "none",
              }}
            >
              {professor.avatar_url ? (
                <img
                  src={professor.avatar_url}
                  alt={professor.full_name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <span
                  style={{
                    fontSize: "20px",
                    fontWeight: 800,
                    color: "white",
                    fontFamily: "Inter, sans-serif",
                    letterSpacing: "-0.5px",
                  }}
                >
                  {initials}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── Card body ─────────────────────────────────────────────── */}
        <div
          style={{
            padding: "44px 20px 24px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            flex: 1,
            justifyContent: "space-between",
          }}
        >
          <div>
            <p
              style={{
                fontSize: "16px",
                fontWeight: 800,
                letterSpacing: "-0.3px",
                color: hovered ? "#ffffff" : "#0F172A",
                transition: "color 0.3s ease",
                fontFamily: "Inter, sans-serif",
                lineHeight: 1.3,
                margin: 0,
              }}
            >
              {professor.full_name}
            </p>

            <p
              style={{
                fontSize: "12px",
                fontWeight: 500,
                color: hovered ? neon : "#64748B",
                marginTop: "4px",
                transition: "color 0.3s ease",
                fontFamily: "Inter, sans-serif",
                margin: "4px 0 0",
              }}
            >
              {professor.subject || "Professor"}
              {professor.department
                ? ` · ${professor.department.toUpperCase()}`
                : ""}
            </p>

            {professor.bio && (
              <p
                style={{
                  fontSize: "12px",
                  lineHeight: 1.5,
                  color: hovered ? "rgba(255,255,255,0.65)" : "#64748B",
                  marginTop: "16px",
                  transition: "color 0.3s ease",
                  fontFamily: "Inter, sans-serif",
                  display: "-webkit-box",
                  WebkitLineClamp: hovered ? undefined : 3,
                  WebkitBoxOrient: "vertical",
                  overflow: hovered ? "visible" : "hidden",
                  margin: "12px 0 0",
                } as React.CSSProperties}
              >
                {professor.bio}
              </p>
            )}
          </div>

          {/* ── Real Stats (Always visible, fills empty space) ──────── */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: "8px",
              marginTop: "20px",
              paddingTop: "20px",
              borderTop: hovered ? `1px solid ${n(0.15)}` : "1px solid #F1F5F9",
              transition: "border-color 0.3s ease",
            }}
          >
            {[
              { label: "Followers", value: professor.followers_count || 0 },
              { label: "Following", value: professor.following_count || 0 },
              { label: "Posts", value: postCount },
            ].map((s) => (
              <div key={s.label} style={{ textAlign: "center" }}>
                <p
                  style={{
                    fontSize: "18px",
                    fontWeight: 800,
                    color: hovered ? "#ffffff" : "#0F172A",
                    transition: "color 0.3s ease",
                    fontFamily: "Inter, sans-serif",
                    lineHeight: 1.1,
                    margin: 0,
                  }}
                >
                  {s.value}
                </p>
                <p
                  style={{
                    fontSize: "11px",
                    fontWeight: 600,
                    letterSpacing: "0.2px",
                    color: hovered ? neon : "#94A3B8",
                    transition: "color 0.3s ease",
                    fontFamily: "Inter, sans-serif",
                    marginTop: "6px",
                    margin: "6px 0 0",
                  }}
                >
                  {s.label}
                </p>
              </div>
            ))}
          </div>

          {/* ── Progressive reveal section ─────────────────────────── */}
          <div
            style={{
              opacity: hovered ? 1 : 0,
              visibility: hovered ? "visible" : "hidden",
              maxHeight: hovered ? "100px" : "0px",
              transform: hovered ? "translateY(0)" : "translateY(10px)",
              transition: [
                `max-height 0.30s cubic-bezier(.4,0,.2,1)`,
                `opacity 0.30s ease ${hovered ? "0.08s" : "0s"}`,
                `transform 0.30s ease ${hovered ? "0.08s" : "0s"}`,
                `visibility 0s linear ${hovered ? "0s" : "0.3s"}`,
              ].join(", "),
            }}
          >
            {/* Topic chips */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: "4px",
                marginTop: "16px",
              }}
            >
              {topics.map((topic) => (
                <span
                  key={topic}
                  style={{
                    fontSize: "10px",
                    fontWeight: 600,
                    color: neon,
                    background: n(0.13),
                    border: `1px solid ${n(0.27)}`,
                    borderRadius: "999px",
                    padding: "3px 10px",
                    fontFamily: "Inter, sans-serif",
                  }}
                >
                  {topic}
                </span>
              ))}
            </div>

            {/* CTA buttons */}
            <div
              style={{
                display: "flex",
                gap: "6px",
                marginTop: "16px",
              }}
            >
              {/* Message */}
              <button
                onClick={(e) => e.stopPropagation()}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  fontSize: "11px",
                  fontWeight: 700,
                  color: neon,
                  background: n(0.13),
                  border: `1px solid ${n(0.33)}`,
                  borderRadius: "11px",
                  cursor: "pointer",
                  fontFamily: "Inter, sans-serif",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "5px",
                  transition: "background 0.2s ease",
                }}
                onMouseEnter={(e) =>
                  ((e.currentTarget as HTMLButtonElement).style.background = n(0.22))
                }
                onMouseLeave={(e) =>
                  ((e.currentTarget as HTMLButtonElement).style.background = n(0.13))
                }
              >
                <MessageCircle size={12} strokeWidth={2.5} />
                Message
              </button>

              {/* Profile */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/profile/${professor.id}`);
                }}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "white",
                  background: gradient,
                  border: "none",
                  borderRadius: "11px",
                  cursor: "pointer",
                  fontFamily: "Inter, sans-serif",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "5px",
                  boxShadow: `0 4px 16px ${n(0.40)}`,
                  transition: "box-shadow 0.2s ease, transform 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 6px 20px ${n(0.55)}`;
                  (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 4px 16px ${n(0.40)}`;
                  (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
                }}
              >
                <User size={12} strokeWidth={2.5} />
                Profile
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
