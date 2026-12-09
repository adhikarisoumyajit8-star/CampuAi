import { Link, useLocation } from "react-router-dom";

import { useAuth } from "@/contexts/AuthContext";

import type {
  AppRole,
} from "@/integrations/mongodb/types";

import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  MessageSquareWarning,
  Megaphone,
  Calendar,
  BarChart3,
  FileText,
  Upload,
  Settings,
  LogOut,
  Bot,
  ClipboardCheck,
  UserCheck,
} from "lucide-react";

import { cn } from "@/lib/utils";

/* =========================================
   NAVIGATION ITEMS
========================================= */
const navItems: {
  path: string;

  label: string;

  icon: typeof LayoutDashboard;

  roles: AppRole[];
}[] = [
    /* =========================================
       DASHBOARD
    ========================================= */
    {
      path: "/",
      label: "Dashboard",
      icon: LayoutDashboard,
      roles: [
        "admin",
        "faculty",
        "student",
      ],
    },

    /* =========================================
       STUDENTS
    ========================================= */
    {
      path: "/students",
      label: "Students",
      icon: GraduationCap,
      roles: [
        "admin",
        "faculty",
      ],
    },

    /* =========================================
       Approval Requests
    ========================================= */
    {
      path: "/approval-requests",
      label: "Approval Requests",
      icon: UserCheck,
      roles: [
        "admin",
        "faculty",
      ],
    },

    /* =========================================
       FACULTY
    ========================================= */
    {
      path: "/faculty",
      label: "Faculty",
      icon: Users,
      roles: ["admin"],
    },

    /* =========================================
       COURSES
    ========================================= */
    {
      path: "/courses",
      label: "Courses",
      icon: BookOpen,
      roles: [
        "admin",
        "faculty",
      ],
    },

    /* =========================================
       ATTENDANCE
    ========================================= */
    {
      path: "/attendance",
      label: "Attendance",
      icon: ClipboardCheck,
      roles: [
        "admin",
        "faculty",
        "student",
      ],
    },
    /* =========================================
       ATTENDANCE ANALYTICS
    ========================================= */
    {
      path: "/attendance-analytics",
      label: "Attendance Analytics",
      icon: BarChart3,
      roles: [
        "admin",
        "faculty",
      ],
    },

    /* =========================================
       FILE UPLOAD
    ========================================= */
    {
      path: "/file-upload",
      label: "File Upload",
      icon: Upload,
      roles: [
        "admin",
        "faculty",
      ],
    },
    /* =========================================
       COMPLAINTS
    ========================================= */
    {
      path: "/complaints",
      label: "Complaints",
      icon: MessageSquareWarning,
      roles: [
        "admin",
        "faculty",
        "student",
      ],
    },

    /* =========================================
       NOTICES
    ========================================= */
    {
      path: "/notices",
      label: "Notice Board",
      icon: Megaphone,
      roles: [
        "admin",
        "faculty",
        "student",
      ],
    },

    /* =========================================
       EVENTS
    ========================================= */
    {
      path: "/events",
      label: "Events",
      icon: Calendar,
      roles: [
        "admin",
        "faculty",
        "student",
      ],
    },

    
    /* =========================================
       ANALYTICS
    ========================================= */
    {
      path: "/analytics",
      label: "Analytics",
      icon: BarChart3,
      roles: ["admin"],
    },

 

    /* =========================================
       SETTINGS
    ========================================= */
    {
      path: "/settings",
      label: "Settings",
      icon: Settings,
      roles: [
        "admin",
        "faculty",
        "student",
      ],
    },
  ];

/* =========================================
   SIDEBAR COMPONENT
========================================= */
const AppSidebar = () => {
  const location =
    useLocation();

  const {
    signOut,
    profile,
    roles,
  } = useAuth();

  /* =========================================
     FILTER VISIBLE ITEMS
  ========================================= */
  const visibleNavItems =
    navItems.filter((item) =>
      item.roles.some((role) =>
        roles.includes(role)
      )
    );

  return (
    <aside className="app-sidebar sticky top-0 flex min-h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      {/* =========================================
          LOGO
      ========================================= */}
      <div className="border-b border-sidebar-border px-5 py-6">
        <div className="sidebar-brand flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary shadow-[0_5px_16px_rgba(0,0,0,0.2)]">
            <GraduationCap className="h-5 w-5 text-sidebar-primary-foreground" />
          </div>

          <div className="sidebar-brand-copy min-w-0">
            <h1
              className="text-lg font-bold tracking-tight text-sidebar-primary-foreground"
              style={{
                fontFamily:
                  "'Space Grotesk', sans-serif",
              }}
            >
              CampusIQ
            </h1>

            <p className="sidebar-role mt-0.5 text-[10px] font-semibold tracking-[0.13em] text-sidebar-foreground/55">
              {roles?.[0]
                ? `${roles[0].toUpperCase()} PANEL`
                : "Management System"}
            </p>
          </div>
        </div>
      </div>

      {/* =========================================
          NAVIGATION
      ========================================= */}
      <nav aria-label="Main navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        <p className="sidebar-nav-label px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/40">Workspace</p>
        {visibleNavItems.map(
          (item) => {
            const isActive =
              location.pathname ===
              item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                title={item.label}
                aria-label={item.label}
                className={cn(
                  "sidebar-link campus-sidebar-link",

                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-[0_5px_14px_rgba(8,19,45,0.25)]"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <item.icon className="h-[18px] w-[18px] shrink-0" />

                <span className="sidebar-link-label truncate">{item.label}</span>
              </Link>
            );
          }
        )}
      </nav>

      {/* =========================================
          FOOTER
      ========================================= */}
      <div className="border-t border-sidebar-border p-4">
        <div className="sidebar-user mb-3 flex items-center gap-3 px-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-sidebar-accent text-xs font-semibold text-sidebar-accent-foreground">
            {profile?.full_name?.[0]?.toUpperCase() ||
              "U"}
          </div>

          <div className="sidebar-user-copy min-w-0 flex-1">
            <p className="text-sm font-medium truncate text-sidebar-primary-foreground">
              {profile?.full_name ||
                "User"}
            </p>
          </div>
        </div>

        {/* =========================================
            SIGN OUT
        ========================================= */}
        <button
          onClick={signOut}
          className="sidebar-signout flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <LogOut className="w-4 h-4" />

          <span className="sidebar-signout-label">Sign out</span>
        </button>
      </div>
    </aside>
  );
};

export default AppSidebar;