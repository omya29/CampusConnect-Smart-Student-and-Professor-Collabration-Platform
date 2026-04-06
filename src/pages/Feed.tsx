import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StudentPulseFeed } from "@/components/feed/StudentPulseFeed";
import { FeedRightSidebar } from "@/components/feed/FeedRightSidebar";

export default function Feed() {
  return (
    <DashboardLayout noPadding>
      <div style={{ background: "#EEF1F8", minHeight: "100vh" }}>
        {/* 2-column main layout */}
        <div
          style={{
            display: "flex",
            gap: "24px",
            padding: "28px 32px 40px",
            alignItems: "flex-start",
          }}
        >
          {/* Feed column (~60% width) */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <StudentPulseFeed />
          </div>

          {/* Right sidebar (fixed 280px) */}
          <FeedRightSidebar />
        </div>
      </div>
    </DashboardLayout>
  );
}
