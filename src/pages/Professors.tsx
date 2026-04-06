import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProfessorCard } from "@/components/professors/ProfessorCard";
import { ProfessorPosts } from "@/components/professors/ProfessorPosts";
import { Loader2, GraduationCap, Sparkles } from "lucide-react";

interface Professor {
  id: string;
  full_name: string;
  subject: string | null;
  year: string | null;
  bio: string | null;
  avatar_url: string | null;
  department: string | null;
  followers_count: number;
  following_count: number;
}

export default function Professors() {
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfessors();
  }, []);

  const fetchProfessors = async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, subject, year, bio, avatar_url, department, followers_count, following_count")
      .eq("role", "professor")
      .order("full_name", { ascending: true });

    if (!error && data) {
      setProfessors(data as Professor[]);
    }
    setLoading(false);
  };

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-10">

        {/* ── Page Header (unchanged) ─────────────────────────────── */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-pink-600 p-8 text-white shadow-xl">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-10 -left-10 w-56 h-56 bg-white/5 rounded-full blur-3xl" />
          <div className="relative flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span className="text-sm font-medium text-white/80 uppercase tracking-wider">
                  3rd Year Faculty
                </span>
              </div>
              <h1 className="text-3xl font-bold">Meet Our Professors</h1>
              <p className="text-white/70 mt-1">
                Dedicated educators shaping the future of technology education
              </p>
            </div>
          </div>
        </div>

        {/* ── Professor Cards on dark glass backdrop ──────────────── */}
        <div
          style={{
            background: "linear-gradient(135deg, #0A0F0D 0%, #0A1A25 100%)",
            borderRadius: "24px",
            padding: "32px",
            boxShadow: "0 8px 40px rgba(0,0,0,0.30)",
          }}
        >
          {/* Section label */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "28px",
            }}
          >
            <div
              style={{
                height: "1px",
                flex: 1,
                background:
                  "linear-gradient(90deg, transparent, rgba(255,255,255,0.12))",
              }}
            />
            <span
              style={{
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.12em",
                color: "rgba(255,255,255,0.35)",
                textTransform: "uppercase",
                fontFamily: "Inter, sans-serif",
              }}
            >
              ✦ Our Faculty ✦
            </span>
            <div
              style={{
                height: "1px",
                flex: 1,
                background:
                  "linear-gradient(90deg, rgba(255,255,255,0.12), transparent)",
              }}
            />
          </div>

          {loading ? (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                padding: "64px 0",
              }}
            >
              <Loader2
                style={{ animation: "spin 1s linear infinite" }}
                size={32}
                color="#6366F1"
              />
            </div>
          ) : professors.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "64px 0",
                color: "rgba(255,255,255,0.35)",
              }}
            >
              <GraduationCap
                style={{ margin: "0 auto 16px", opacity: 0.3 }}
                size={48}
              />
              <p style={{ fontFamily: "Inter, sans-serif" }}>
                No professor profiles found. Please run the database seed.
              </p>
            </div>
          ) : (
            /* Responsive flex-wrap grid — cards are fixed 240px wide */
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "24px",
                justifyContent: "center",
              }}
            >
              {professors.map((prof) => (
                <ProfessorCard key={prof.id} professor={prof} />
              ))}
            </div>
          )}
        </div>

        {/* ── Professor Posts Section (unchanged) ─────────────────── */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px flex-1 bg-border" />
            <h2 className="text-xl font-bold flex items-center gap-2 text-foreground">
              <span>📝</span>
              <span>Professor Posts</span>
            </h2>
            <div className="h-px flex-1 bg-border" />
          </div>
          <ProfessorPosts />
        </div>
      </div>
    </DashboardLayout>
  );
}
