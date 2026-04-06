export function SkeletonPost() {
  const shimmer: React.CSSProperties = {
    background: "linear-gradient(90deg, #f0f2ff 25%, #e8eaf6 50%, #f0f2ff 75%)",
    backgroundSize: "200% 100%",
    animation: "skeleton-shimmer 1.5s infinite",
    borderRadius: "8px",
  };

  return (
    <div
      style={{
        background: "#ffffff",
        borderRadius: "16px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)",
        padding: "24px",
        opacity: 0.55,
      }}
    >
      {/* Author row */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
        <div style={{ ...shimmer, width: "40px", height: "40px", borderRadius: "50%" }} />
        <div style={{ flex: 1 }}>
          <div style={{ ...shimmer, width: "140px", height: "14px", marginBottom: "6px" }} />
          <div style={{ ...shimmer, width: "90px", height: "11px" }} />
        </div>
        <div style={{ ...shimmer, width: "64px", height: "28px", borderRadius: "999px" }} />
      </div>

      {/* Body lines */}
      <div style={{ ...shimmer, width: "100%", height: "13px", marginBottom: "8px" }} />
      <div style={{ ...shimmer, width: "88%", height: "13px", marginBottom: "8px" }} />
      <div style={{ ...shimmer, width: "72%", height: "13px", marginBottom: "20px" }} />

      {/* Code block skeleton */}
      <div
        style={{
          ...shimmer,
          width: "100%",
          height: "72px",
          borderRadius: "12px",
          marginBottom: "16px",
        }}
      />

      {/* Hashtag chips */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
        {["100px", "80px", "110px"].map((w, i) => (
          <div key={i} style={{ ...shimmer, width: w, height: "24px", borderRadius: "999px" }} />
        ))}
      </div>

      {/* Engagement row */}
      <div
        style={{
          display: "flex",
          gap: "16px",
          paddingTop: "16px",
          borderTop: "1px solid #f3f4f6",
        }}
      >
        {[60, 60, 36, 36].map((w, i) => (
          <div key={i} style={{ ...shimmer, width: `${w}px`, height: "28px", borderRadius: "8px" }} />
        ))}
      </div>

      <style>{`
        @keyframes skeleton-shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
