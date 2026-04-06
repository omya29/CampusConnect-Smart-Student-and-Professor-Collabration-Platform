import { Bell, Plus, Search, Send } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import { useState } from "react";

export function FeedTopBar() {
  const { profile } = useAuth();
  const [searchVal, setSearchVal] = useState("");

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  return (
    <div
      className="feed-topbar"
      style={{
        background: "rgba(255,255,255,0.75)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: "1px solid rgba(99,102,241,0.10)",
        padding: "0 32px",
        height: "64px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "sticky",
        top: 0,
        zIndex: 40,
        gap: "16px",
      }}
    >
      {/* Search bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          background: "#F1F3FB",
          borderRadius: "999px",
          padding: "0 16px",
          height: "40px",
          maxWidth: "380px",
          width: "100%",
          border: "1.5px solid rgba(99,102,241,0.13)",
          transition: "border-color 0.2s",
        }}
        className="feed-search-bar"
      >
        <Search size={16} color="#6366F1" strokeWidth={2.2} />
        <input
          type="text"
          placeholder="Search posts, topics, people…"
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          style={{
            border: "none",
            outline: "none",
            background: "transparent",
            fontSize: "14px",
            color: "#1e1e2e",
            width: "100%",
          }}
        />
      </div>

      {/* Actions */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", flexShrink: 0 }}>
        {/* Notification Bell */}
        <Link to="/notifications" style={{ textDecoration: "none" }}>
          <button
            style={{
              position: "relative",
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              border: "1.5px solid rgba(99,102,241,0.15)",
              background: "#F1F3FB",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "background 0.2s, transform 0.15s",
            }}
            className="feed-icon-btn"
          >
            <Bell size={18} color="#6366F1" strokeWidth={2} />
            <span
              style={{
                position: "absolute",
                top: "7px",
                right: "7px",
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: "#EF4444",
                border: "2px solid white",
              }}
            />
          </button>
        </Link>

        {/* + Post Button */}
        <Link to="/posts/new" style={{ textDecoration: "none" }}>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "0 18px",
              height: "40px",
              borderRadius: "999px",
              border: "none",
              background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
              color: "white",
              fontWeight: 600,
              fontSize: "14px",
              cursor: "pointer",
              boxShadow: "0 4px 14px rgba(99,102,241,0.28)",
              transition: "box-shadow 0.2s, transform 0.15s",
            }}
            className="feed-post-btn"
          >
            <Plus size={16} strokeWidth={2.5} />
            Post
          </button>
        </Link>

        {/* User avatar */}
        <Link to={`/settings`} style={{ textDecoration: "none" }}>
          <Avatar
            style={{
              width: "40px",
              height: "40px",
              border: "2.5px solid rgba(99,102,241,0.3)",
              cursor: "pointer",
            }}
          >
            <AvatarImage src={profile?.avatar_url || undefined} />
            <AvatarFallback
              style={{
                background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
                color: "white",
                fontWeight: 700,
                fontSize: "13px",
              }}
            >
              {profile?.full_name ? getInitials(profile.full_name) : "U"}
            </AvatarFallback>
          </Avatar>
        </Link>
      </div>
    </div>
  );
}
