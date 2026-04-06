import { ReactNode } from "react";
import { DashboardHeader } from "./DashboardHeader";
import { DashboardSidebar } from "./DashboardSidebar";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";

interface DashboardLayoutProps {
  children: ReactNode;
  hideHeader?: boolean;
  noPadding?: boolean;
}

export function DashboardLayout({ children, hideHeader = false, noPadding = false }: DashboardLayoutProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      {!hideHeader && <DashboardHeader />}
      <div className="flex">
        <DashboardSidebar />
        <main className={`flex-1 ${noPadding ? "" : "p-4 md:p-6 lg:p-8"}`}>{children}</main>
      </div>
    </div>
  );
}
