// import { ReactNode } from "react";
// import AppSidebar from "./AppSidebar";
// import FloatingChatbot from "@/components/chatbot/FloatingChatbot";

// const AppLayout = ({ children }: { children: ReactNode }) => {
//   return (
//     <div className="flex min-h-screen bg-background">
//       <AppSidebar />
//       <FloatingChatbot />

//       <main className="flex-1 overflow-auto">
//         <div className="p-8">
//           {children}
//         </div>
//       </main>
//     </div>
//   );
// };

// export default AppLayout;


import { ReactNode } from "react";

import AppSidebar from "./AppSidebar";
import AppFooter from "./AppFooter";

import FloatingChatbot from "@/components/chatbot/FloatingChatbot";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/students": "Students",
  "/approval-requests": "Approval Requests",
  "/faculty": "Faculty",
  "/courses": "Courses",
  "/attendance": "Attendance",
  "/attendance-analytics": "Attendance Analytics",
  "/file-upload": "File Upload",
  "/complaints": "Complaints",
  "/notices": "Notice Board",
  "/events": "Events",
  "/analytics": "Analytics",
  "/settings": "Settings",
};

const AppLayout = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation();
  const { profile, roles } = useAuth();
  const pageTitle = pageTitles[pathname] || "CampusIQ";

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />

      <FloatingChatbot />

      <main className="flex min-h-screen min-w-0 flex-1 flex-col overflow-auto">
        <header className="sticky top-0 z-20 flex h-[4.5rem] items-center justify-between border-b border-border/70 bg-white/95 px-5 backdrop-blur-md sm:px-8">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">CampusIQ / Workspace</p>
            <h1 className="truncate text-base font-semibold text-foreground sm:text-lg">{pageTitle}</h1>
          </div>
          <div className="ml-4 flex shrink-0 items-center gap-3">
            <span className="hidden rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-amber-800 sm:inline-flex">
              {roles?.[0] || "Campus"} portal
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-sm font-semibold text-primary">
              {profile?.full_name?.[0]?.toUpperCase() || "U"}
            </div>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </div>

        <AppFooter />
      </main>
    </div>
  );
};

export default AppLayout;