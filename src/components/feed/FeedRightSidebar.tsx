import { useState } from "react";
import { Flame, MapPin, Calendar, Clock, Users, CheckCircle2, Circle, UserPlus, Plus } from "lucide-react";


const CARD_STYLE: React.CSSProperties = {
  background: "#ffffff",
  borderRadius: "16px",
  boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
  padding: "20px",
  marginBottom: "16px",
  transition: "transform 0.2s, box-shadow 0.2s",
};

const SECTION_TITLE: React.CSSProperties = {
  fontSize: "15px",
  fontWeight: 700,
  color: "#1e1e2e",
  marginBottom: "14px",
  display: "flex",
  alignItems: "center",
  gap: "8px",
};

// ─── Trending Topics ─────────────────────────────────────────────────────────
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

function TrendingTopicsCard() {
  const [trendingTopics, setTrendingTopics] = useState<{ tag: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTrending() {
      // Fetch latest 100 posts to find trending hashtags
      const { data, error } = await supabase
        .from("posts")
        .select("hashtags")
        .not("hashtags", "is", null)
        .order("created_at", { ascending: false })
        .limit(100);

      if (error || !data) {
        setLoading(false);
        return;
      }

      // Aggregate tags
      const counts: Record<string, number> = {};
      data.forEach((post) => {
        post.hashtags?.forEach((tag) => {
          const lower = tag.toLowerCase();
          counts[lower] = (counts[lower] || 0) + 1;
        });
      });

      // Sort and take top 5
      const sorted = Object.entries(counts)
        .map(([tag, count]) => ({ tag, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      setTrendingTopics(sorted);
      setLoading(false);
    }
    fetchTrending();
  }, []);

  return (
    <div style={CARD_STYLE} className="sidebar-card">
      <div style={SECTION_TITLE}>
        <Flame size={17} color="#F97316" />
        Trending Topics
      </div>
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "10px 0" }}>
          <span style={{ fontSize: "12px", color: "#9ca3af" }}>Loading trends...</span>
        </div>
      ) : trendingTopics.length === 0 ? (
        <div style={{ textAlign: "center", padding: "10px 0" }}>
          <span style={{ fontSize: "12px", color: "#9ca3af" }}>No trending topics yet</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          {trendingTopics.map((t, i) => (
            <div
              key={t.tag}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "8px 10px",
                borderRadius: "10px",
                cursor: "pointer",
                transition: "background 0.15s",
              }}
              className="trending-row"
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: 700,
                    color: "#6366F1",
                    width: "18px",
                    textAlign: "center",
                  }}
                >
                  {i + 1}
                </span>
                <div>
                  <p
                    style={{
                      fontSize: "13px",
                      fontWeight: 700,
                      color: i === 0 ? "#6366F1" : "#1e1e2e",
                      lineHeight: 1.2,
                    }}
                  >
                    #{t.tag}
                  </p>
                </div>
              </div>
              <span style={{ fontSize: "11px", color: "#8b8fa8", fontWeight: 500 }}>
                {t.count} post{t.count !== 1 ? 's' : ''}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Active Professors ────────────────────────────────────────────────────────
import { UserMinus } from "lucide-react";

function ActiveProfessorsCard() {
  const { user } = useAuth();
  const [professors, setProfessors] = useState<any[]>([]);
  const [following, setFollowing] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      // Fetch newest / active professors
      const { data: profs } = await supabase
        .from("profiles")
        .select("*")
        .eq("role", "professor")
        .order("updated_at", { ascending: false })
        .limit(3);

      if (profs) setProfessors(profs);

      // Fetch the current user's follows
      if (user) {
        const { data: follows } = await supabase
          .from("follows")
          .select("following_id")
          .eq("follower_id", user.id);
        if (follows) {
          setFollowing(follows.map((f: any) => f.following_id));
        }
      }
      setLoading(false);
    }
    loadData();
  }, [user]);

  const handleFollowToggle = async (profId: string) => {
    if (!user || toggling) return;
    setToggling(profId);
    
    if (following.includes(profId)) {
      await supabase
        .from("follows")
        .delete()
        .eq("follower_id", user.id)
        .eq("following_id", profId);
      setFollowing((prev) => prev.filter((id) => id !== profId));
    } else {
      await supabase
        .from("follows")
        .insert({ follower_id: user.id, following_id: profId });
      setFollowing((prev) => [...prev, profId]);
    }
    setToggling(null);
  };

  const colors = ["#6366F1", "#8B5CF6", "#EC4899"];

  return (
    <div style={CARD_STYLE} className="sidebar-card">
      <div style={SECTION_TITLE}>
        <span style={{ fontSize: "17px" }}>🎓</span>
        Active Professors
      </div>
      
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "10px 0" }}>
          <span style={{ fontSize: "12px", color: "#9ca3af" }}>Loading...</span>
        </div>
      ) : professors.length === 0 ? (
        <div style={{ textAlign: "center", padding: "10px 0" }}>
          <span style={{ fontSize: "12px", color: "#9ca3af" }}>No professors found</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {professors.map((prof, i) => {
            const isFollowing = following.includes(prof.id);
            const isToggling = toggling === prof.id;
            const initials = prof.full_name
              .split(" ")
              .map((n: string) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2);
            const color = colors[i % colors.length];

            return (
              <div
                key={prof.id}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  {/* Avatar with online dot */}
                  <div style={{ position: "relative", flexShrink: 0 }}>
                    {prof.avatar_url ? (
                      <img 
                        src={prof.avatar_url} 
                        alt="avatar" 
                        style={{
                          width: "36px", height: "36px", borderRadius: "50%", objectFit: "cover",
                          border: `2px solid ${color}40`
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "36px",
                          height: "36px",
                          borderRadius: "50%",
                          background: `linear-gradient(135deg, ${color}33, ${color}55)`,
                          border: `2px solid ${color}40`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 700,
                          fontSize: "12px",
                          color: color,
                        }}
                      >
                        {initials}
                      </div>
                    )}
                    <span
                      style={{
                        position: "absolute",
                        bottom: "1px",
                        right: "1px",
                        width: "9px",
                        height: "9px",
                        borderRadius: "50%",
                        background: "#22C55E",
                        border: "2px solid white",
                      }}
                    />
                  </div>
                  <div>
                    <p style={{ fontSize: "13px", fontWeight: 600, color: "#1e1e2e", lineHeight: 1.2 }}>
                      {prof.full_name}
                    </p>
                    <p style={{ fontSize: "11px", color: "#8b8fa8", marginTop: "1px" }}>
                      {prof.department || "Professor"}
                    </p>
                  </div>
                </div>
                {user?.id !== prof.id && (
                  <button
                    onClick={() => handleFollowToggle(prof.id)}
                    disabled={isToggling}
                    style={{
                      height: "28px",
                      padding: "0 12px",
                      borderRadius: "999px",
                      border: "1.5px solid",
                      borderColor: isFollowing ? "rgba(239,68,68,0.2)" : "#6366F1",
                      background: isFollowing ? "#fef2f2" : "transparent",
                      color: isFollowing ? "#EF4444" : "#6366F1",
                      fontSize: "11px",
                      fontWeight: 600,
                      cursor: isToggling ? "wait" : "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      transition: "all 0.15s",
                      opacity: isToggling ? 0.7 : 1
                    }}
                    className={isFollowing ? "unfollow-btn" : "follow-btn"}
                  >
                    {isFollowing ? (
                      <>
                        <UserMinus size={11} strokeWidth={2.5} />
                        Unfollow
                      </>
                    ) : (
                      <>
                        <UserPlus size={11} strokeWidth={2.5} />
                        Follow
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Next Event ───────────────────────────────────────────────────────────────
import { Check } from "lucide-react";
import { format } from "date-fns";

const eventAvatars = ["RA", "SK", "PD", "MV"];

function NextEventCard() {
  const { user } = useAuth();
  const [event, setEvent] = useState<any>(null);
  const [registeredCount, setRegisteredCount] = useState(0);
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    async function loadEvent() {
      // Note: Comparing dates directly with strings can work for simple ISO, but to be sure we just fetch the next event >= today
      const today = new Date().toISOString().split("T")[0];
      const { data: events } = await supabase
        .from("events")
        .select("*")
        .gte("event_date", today)
        .order("event_date", { ascending: true })
        .limit(1);

      if (events && events.length > 0) {
        const ev = events[0];
        setEvent(ev);

        // Fetch attendees
        const { data: attendees } = await supabase
          .from("event_attendees")
          .select("user_id")
          .eq("event_id", ev.id);
        
        if (attendees) {
          setRegisteredCount(attendees.length);
          if (user && attendees.some((a) => a.user_id === user.id)) {
            setIsRegistered(true);
          }
        }
      }
      setLoading(false);
    }
    loadEvent();
  }, [user]);

  const handleRegister = async () => {
    if (!user || !event || isRegistered || registering) return;
    setRegistering(true);

    const { error } = await supabase
      .from("event_attendees")
      .insert({ event_id: event.id, user_id: user.id });
    
    if (!error) {
      setIsRegistered(true);
      setRegisteredCount(prev => prev + 1);
    }
    setRegistering(false);
  };

  if (loading) {
    return (
      <div style={{ ...CARD_STYLE, padding: "24px" }} className="sidebar-card">
        <span style={{ fontSize: "12px", color: "#9ca3af" }}>Loading event...</span>
      </div>
    );
  }

  if (!event) {
    return (
      <div style={{ ...CARD_STYLE, padding: "24px" }} className="sidebar-card">
        <div style={SECTION_TITLE}>Upcoming Event</div>
        <span style={{ fontSize: "13px", color: "#6b7280" }}>No upcoming events scheduled yet.</span>
      </div>
    );
  }

  const capacity = event.max_capacity || 100;
  const registeredPct = Math.min((registeredCount / capacity) * 100, 100);

  return (
    <div
      style={{
        ...CARD_STYLE,
        background: "linear-gradient(145deg, #1e1b4b 0%, #312e81 60%, #4338ca 100%)",
        color: "white",
        boxShadow: "0 8px 32px rgba(99,102,241,0.3)",
      }}
      className="sidebar-card"
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          background: "rgba(255,255,255,0.12)",
          borderRadius: "999px",
          padding: "3px 10px",
          fontSize: "10px",
          fontWeight: 700,
          letterSpacing: "0.05em",
          marginBottom: "12px",
          color: "#c7d2fe",
        }}
      >
        <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#818cf8", display: "inline-block" }} />
        NEXT EVENT
      </div>

      <h3
        style={{
          fontSize: "16px",
          fontWeight: 800,
          color: "white",
          marginBottom: "14px",
          lineHeight: 1.25,
        }}
      >
        {event.title}
      </h3>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "#c7d2fe" }}>
          <Calendar size={13} color="#818cf8" />
          {event.event_date ? format(new Date(event.event_date), "MMMM d, yyyy") : "TBD"}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "#c7d2fe" }}>
          <MapPin size={13} color="#818cf8" />
          {event.location || "Online"}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "#c7d2fe" }}>
          <Clock size={13} color="#818cf8" />
          {event.start_time ? event.start_time.slice(0, 5) : "10:00"} – {event.end_time ? event.end_time.slice(0, 5) : "16:00"}
        </div>
      </div>

      {/* Seats + Avatar stack */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          {eventAvatars.map((av, i) => (
            <div
              key={i}
              style={{
                width: "26px",
                height: "26px",
                borderRadius: "50%",
                background: `hsl(${240 + i * 20}, 70%, 60%)`,
                border: "2px solid #312e81",
                marginLeft: i === 0 ? 0 : "-8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "9px",
                fontWeight: 700,
                color: "white",
              }}
            >
              {av}
            </div>
          ))}
          <span style={{ marginLeft: "8px", fontSize: "11px", color: "#c7d2fe", fontWeight: 500 }}>
            +{registeredCount > 4 ? registeredCount - 4 : 0} registered
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11px", color: "#c7d2fe" }}>
          <Users size={12} />
          {registeredCount} / {capacity}
        </div>
      </div>

      {/* Progress bar */}
      <div
        style={{
          height: "5px",
          background: "rgba(255,255,255,0.15)",
          borderRadius: "999px",
          marginBottom: "16px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${registeredPct}%`,
            background: "linear-gradient(90deg, #818cf8, #c084fc)",
            borderRadius: "999px",
            transition: "width 0.4s ease",
          }}
        />
      </div>

      <button
        onClick={handleRegister}
        disabled={isRegistered || registering}
        style={{
          width: "100%",
          height: "40px",
          borderRadius: "12px",
          border: "none",
          background: isRegistered ? "rgba(34,197,94,0.15)" : "white",
          color: isRegistered ? "#4ade80" : "#4338ca",
          fontWeight: 700,
          fontSize: "13px",
          cursor: isRegistered ? "default" : (registering ? "wait" : "pointer"),
          transition: "all 0.15s",
          boxShadow: isRegistered ? "none" : "0 4px 12px rgba(0,0,0,0.15)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "6px"
        }}
        className={isRegistered ? "" : "register-btn"}
      >
        {isRegistered ? (
          <>
            <Check size={16} strokeWidth={3} />
            Registered
          </>
        ) : (
          "Register Now →"
        )}
      </button>
    </div>
  );
}

// ─── Today's Tasks ────────────────────────────────────────────────────────────
import { Eye, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

function TodaysTasksCard({ isProfessor }: { isProfessor?: boolean }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<{ id: string; text: string; done: boolean }[]>([]);
  const [newTask, setNewTask] = useState("");
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);

  // Professor view completions state
  const [viewTaskId, setViewTaskId] = useState<string | null>(null);
  const [completions, setCompletions] = useState<any[]>([]);
  const [completionsLoading, setCompletionsLoading] = useState(false);

  const fetchTasks = async () => {
    if (!user) return;
    
    const { data: remoteTasks } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: true });

    const { data: myCompletions } = await supabase
      .from("task_completions")
      .select("task_id")
      .eq("user_id", user.id);

    const completedIds = new Set(myCompletions?.map(c => c.task_id) || []);

    if (remoteTasks) {
      setTasks(remoteTasks.map(t => ({
        id: t.id,
        text: t.text,
        done: completedIds.has(t.id)
      })));
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();
  }, [user]);

  const toggleTask = async (id: string, currentlyDone: boolean) => {
    if (!user || toggling) return;
    setToggling(id);
    
    if (currentlyDone) {
      await supabase.from("task_completions").delete().eq("task_id", id).eq("user_id", user.id);
      setTasks(prev => prev.map(t => t.id === id ? { ...t, done: false } : t));
    } else {
      await supabase.from("task_completions").insert({ task_id: id, user_id: user.id });
      setTasks(prev => prev.map(t => t.id === id ? { ...t, done: true } : t));
    }
    setToggling(null);
  };

  const addTask = async () => {
    const text = newTask.trim();
    if (!text || !user || !isProfessor) return;
    const tempId = Date.now().toString();
    setTasks(prev => [...prev, { id: tempId, text, done: false }]);
    setNewTask("");
    
    await supabase.from("tasks").insert({ text, created_by: user.id });
    fetchTasks(); // refresh for real UUIDs
  };

  const deleteTask = async (id: string) => {
    if (!isProfessor) return;
    setTasks(prev => prev.filter(t => t.id !== id));
    await supabase.from("tasks").delete().eq("id", id);
  };

  const openCompletions = async (id: string) => {
    setViewTaskId(id);
    setCompletionsLoading(true);
    // Join with profiles
    const { data } = await supabase
      .from("task_completions")
      .select(`
        completed_at,
        profiles:user_id ( full_name, department, year )
      `)
      .eq("task_id", id)
      .order("completed_at", { ascending: false });
    
    setCompletions(data || []);
    setCompletionsLoading(false);
  };

  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <>
      <div style={CARD_STYLE} className="sidebar-card">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
          <div style={SECTION_TITLE}>
            <span style={{ fontSize: "17px" }}>✅</span>
            Today's Tasks
          </div>
          <span
            style={{
              fontSize: "11px",
              fontWeight: 700,
              color: "#6366F1",
              background: "#eef2ff",
              padding: "2px 8px",
              borderRadius: "999px",
              marginBottom: "14px",
            }}
          >
            {doneCount}/{tasks.length}
          </span>
        </div>

        {/* Progress bar */}
        <div
          style={{
            height: "4px",
            background: "#f3f4f6",
            borderRadius: "999px",
            marginBottom: "14px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${tasks.length > 0 ? (doneCount / tasks.length) * 100 : 0}%`,
              background: "linear-gradient(90deg, #6366F1, #8B5CF6)",
              borderRadius: "999px",
              transition: "width 0.4s ease",
            }}
          />
        </div>

        {/* Task list */}
        {loading ? (
          <div style={{textAlign: "center", padding: "10px", color: "#9ca3af", fontSize: "12px"}}>Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div style={{textAlign: "center", padding: "10px", color: "#9ca3af", fontSize: "12px"}}>No tasks actively assigned</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "14px" }}>
            {tasks.map((task) => (
              <div
                key={task.id}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "10px",
                  padding: "6px",
                  borderRadius: "8px",
                  transition: "background 0.15s",
                  background: isProfessor ? "transparent" : (task.done ? "#f8fafc" : "transparent"),
                }}
                className="task-row group"
              >
                {/* Checkbox (Clickable to toggle) */}
                <div 
                  onClick={() => toggleTask(task.id, task.done)}
                  style={{
                    cursor: toggling === task.id ? "wait" : "pointer",
                    display: "flex",
                    alignItems: "center", 
                    opacity: toggling === task.id ? 0.5 : 1
                  }}
                >
                  {task.done ? (
                    <CheckCircle2
                      size={16}
                      color="#22C55E"
                      strokeWidth={2.5}
                      style={{ flexShrink: 0, marginTop: "2px" }}
                    />
                  ) : (
                    <Circle
                      size={16}
                      color="#d1d5db"
                      strokeWidth={2}
                      style={{ flexShrink: 0, marginTop: "2px" }}
                    />
                  )}
                </div>

                {/* Task Text */}
                <span
                  style={{
                    flex: 1,
                    fontSize: "13px",
                    color: task.done ? "#9ca3af" : "#1e1e2e",
                    textDecoration: task.done ? "line-through" : "none",
                    lineHeight: 1.45,
                    userSelect: "none",
                  }}
                >
                  {task.text}
                </span>

                {/* Professor Actions */}
                {isProfessor && (
                  <div style={{ display: "flex", gap: "4px", opacity: 0 }} className="group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openCompletions(task.id)}
                      title="View completions"
                      style={{
                        background: "#e8eaf6", border: "none", borderRadius: "6px", padding: "4px", cursor: "pointer", color: "#6366F1"
                      }}
                    >
                      <Eye size={12} strokeWidth={2.5} />
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      title="Delete task"
                      style={{
                        background: "#fee2e2", border: "none", borderRadius: "6px", padding: "4px", cursor: "pointer", color: "#ef4444"
                      }}
                    >
                      <Trash2 size={12} strokeWidth={2.5} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Add task input (Professors only) */}
        {isProfessor && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "#f8f9ff",
              border: "1.5px solid rgba(99,102,241,0.15)",
              borderRadius: "10px",
              padding: "0 6px 0 12px",
              height: "38px",
            }}
          >
            <input
              type="text"
              placeholder="Assign a global task…"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTask()}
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
              onClick={addTask}
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "8px",
                border: "none",
                background: newTask.trim()
                  ? "linear-gradient(135deg, #6366F1, #8B5CF6)"
                  : "#e5e7eb",
                color: newTask.trim() ? "white" : "#9ca3af",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: newTask.trim() ? "pointer" : "default",
                transition: "all 0.15s",
                flexShrink: 0,
              }}
            >
              <Plus size={14} strokeWidth={2.5} />
            </button>
          </div>
        )}
      </div>

      <Dialog open={!!viewTaskId} onOpenChange={(open) => !open && setViewTaskId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Task Completions</DialogTitle>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto">
            {completionsLoading ? (
              <p className="text-sm text-muted-foreground text-center py-4">Loading completions...</p>
            ) : completions.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No students have completed this task yet.</p>
            ) : (
              <div className="space-y-3">
                {completions.map((comp, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <div className="flex flex-col">
                      <span className="font-semibold text-sm">{comp.profiles?.full_name || "Unknown Student"}</span>
                      <span className="text-xs text-muted-foreground">
                        {comp.profiles?.department || "No Department"} {comp.profiles?.year ? `• ${comp.profiles?.year}` : ""}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                      ✓ Done
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────
import { useAuth } from "@/contexts/AuthContext";

export function FeedRightSidebar() {
  const { profile } = useAuth();
  const isProfessor = profile?.role === "professor";

  return (
    <aside
      style={{
        width: "280px",
        flexShrink: 0,
        position: "sticky",
        top: "88px", /* 64px header + 24px gap/padding */
        height: "calc(100vh - 100px)",
        overflowY: "auto",
        paddingRight: "4px", /* avoid scrollbar overlap */
      }}
      className="feed-right-sidebar"
    >
      <TrendingTopicsCard />
      <ActiveProfessorsCard />
      <NextEventCard />
      <TodaysTasksCard isProfessor={isProfessor} />

      <style>{`
        .sidebar-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0,0,0,0.06), 0 16px 32px rgba(0,0,0,0.09) !important;
        }
        .trending-row:hover {
          background: #f1f3fb;
        }
        .follow-btn:hover {
          background: #6366F1 !important;
          color: white !important;
        }
        .register-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(0,0,0,0.2) !important;
        }
        .feed-icon-btn:hover {
          background: #e8eaf6 !important;
          transform: scale(1.05);
        }
        .feed-post-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(99,102,241,0.4) !important;
        }
        .task-row:hover {
          background: #f1f3fb;
        }
        /* Hide scrollbar for an elegant look on the right sidebar */
        .feed-right-sidebar::-webkit-scrollbar {
          width: 4px;
        }
        .feed-right-sidebar::-webkit-scrollbar-track {
          background: transparent;
        }
        .feed-right-sidebar::-webkit-scrollbar-thumb {
          background: rgba(99,102,241,0.2);
          border-radius: 4px;
        }
      `}</style>
    </aside>
  );
}
