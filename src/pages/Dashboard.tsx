import { useEffect, useState } from "react";
import { dbApi } from "@/integrations/mongodb/api";
import { useAuth } from "@/contexts/AuthContext";
import type { Complaint, Notice } from "@/integrations/mongodb/types";
import AppLayout from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, GraduationCap, Users, BookOpen, MessageSquareWarning, Calendar, Megaphone, Sparkles } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Link } from "react-router-dom";

const COLORS = ["hsl(222,58%,24%)", "hsl(214,82%,55%)", "hsl(202,82%,72%)", "hsl(43,78%,52%)"];

const Dashboard = () => {
  const { profile } = useAuth();
  const [stats, setStats] = useState({ students: 0, faculty: 0, courses: 0, complaints: 0, events: 0, notices: 0 });
  const [recentComplaints, setRecentComplaints] = useState<Complaint[]>([]);
  const [recentNotices, setRecentNotices] = useState<Notice[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [students, faculty, courses, complaints, events, notices] = await Promise.all([
          dbApi.count("students"),
          dbApi.count("faculty"),
          dbApi.count("courses"),
          dbApi.count("complaints"),
          dbApi.count("events"),
          dbApi.count("notices"),
        ]);
        setStats({ students, faculty, courses, complaints, events, notices });
      } catch (error) {
        console.warn("Unable to load dashboard stats.", error);
      }
    };
    const fetchRecent = async () => {
      try {
        const [comp, notices] = await Promise.all([
          dbApi.list("complaints", { sort: "created_at:desc", limit: 5 }),
          dbApi.list("notices", { sort: "created_at:desc", limit: 5 }),
        ]);
        setRecentComplaints(comp);
        setRecentNotices(notices);
      } catch (error) {
        console.warn("Unable to load recent dashboard data.", error);
      }
    };
    fetchStats();
    fetchRecent();
  }, []);

  const statCards = [
    { label: "Students", value: stats.students, icon: GraduationCap, tone: "bg-blue-50 text-primary" },
    { label: "Faculty", value: stats.faculty, icon: Users, tone: "bg-sky-50 text-sky-700" },
    { label: "Courses", value: stats.courses, icon: BookOpen, tone: "bg-amber-50 text-amber-700" },
    { label: "Complaints", value: stats.complaints, icon: MessageSquareWarning, tone: "bg-rose-50 text-rose-700" },
    { label: "Events", value: stats.events, icon: Calendar, tone: "bg-indigo-50 text-indigo-700" },
    { label: "Notices", value: stats.notices, icon: Megaphone, tone: "bg-cyan-50 text-cyan-800" },
  ];

  const chartData = statCards.map((s) => ({ name: s.label, value: s.value }));
  const firstName = profile?.full_name?.split(" ")[0] || "there";
  const today = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <AppLayout>
      <div className="mx-auto max-w-[1500px] space-y-6 lg:space-y-8">
        <section className="relative isolate overflow-hidden rounded-[1.5rem] bg-primary px-6 py-7 text-white shadow-[0_16px_40px_rgba(27,48,82,0.16)] sm:px-8 sm:py-9">
          <div aria-hidden="true" className="absolute -right-10 -top-24 -z-10 h-64 w-64 rounded-full border border-white/10" />
          <div aria-hidden="true" className="absolute -right-2 -top-16 -z-10 h-48 w-48 rounded-full border border-white/10" />
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-blue-50">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                Your campus at a glance
              </div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Welcome back, {firstName}</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/85 sm:text-base">
                A clear view of your campus community, updates, and activity — all in one place.
              </p>
            </div>
            <div className="shrink-0 border-l-2 border-amber-400 pl-4">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-blue-100/70">Today</p>
              <p className="mt-1 text-sm font-semibold text-white">{today}</p>
            </div>
          </div>
        </section>

        <section aria-label="Campus statistics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {statCards.map((s) => (
            <Card key={s.label} className="group rounded-2xl border-border/75 shadow-[0_5px_20px_rgba(24,44,74,0.035)] transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_12px_28px_rgba(24,44,74,0.09)]">
              <CardContent className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${s.tone} transition-transform group-hover:scale-105`}>
                  <s.icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">{s.label}</p>
                  <p className="mt-0.5 text-2xl font-semibold tabular-nums tracking-tight text-foreground">{s.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card className="campus-panel">
            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
              <div>
                <CardTitle className="text-base font-semibold">Campus overview</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Current totals across your campus</p>
              </div>
              <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-primary">Overview</span>
            </CardHeader>
            <CardContent className="pt-4">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 5" stroke="hsl(218,24%,89%)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "hsl(220,10%,45%)" }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "hsl(220,10%,45%)" }} />
                  <Tooltip cursor={{ fill: "hsl(218,86%,96%)" }} contentStyle={{ borderRadius: 12, borderColor: "hsl(218,24%,89%)" }} />
                  <Bar dataKey="value" fill="hsl(214,82%,48%)" radius={[6, 6, 0, 0]} maxBarSize={38} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="campus-panel">
            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
              <div>
                <CardTitle className="text-base font-semibold">Community mix</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Students, faculty, courses, and complaints</p>
              </div>
              <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-amber-800">Distribution</span>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-2 pt-2 sm:flex-row sm:justify-around">
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={chartData.slice(0, 4)} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={82} paddingAngle={3}>
                    {chartData.slice(0, 4).map((_, i) => <Cell key={i} fill={COLORS[i]} stroke="white" strokeWidth={3} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, borderColor: "hsl(218,24%,89%)" }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid w-full grid-cols-2 gap-x-4 gap-y-3 pb-3 sm:w-auto sm:grid-cols-1">
                {chartData.slice(0, 4).map((item, i) => (
                  <div key={item.name} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                    <span>{item.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <Card className="campus-panel">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle className="text-base font-semibold">Recent complaints</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Latest reports from your community</p>
              </div>
              <Link to="/complaints" aria-label="View all complaints" className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-blue-50 hover:text-primary">
                <ArrowRight className="h-4 w-4" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-2">
              {recentComplaints.length === 0 && <p className="rounded-xl bg-muted/60 px-4 py-6 text-center text-sm text-muted-foreground">No complaints yet.</p>}
              {recentComplaints.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/60 px-4 py-3 transition-colors hover:bg-blue-50/50">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{c.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{c.category}</p>
                  </div>
                  <Badge variant={c.status === "resolved" ? "default" : c.status === "pending" ? "secondary" : "destructive"} className="shrink-0 capitalize">
                    {c.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="campus-panel">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <div>
                <CardTitle className="text-base font-semibold">Latest notices</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">Important updates from campus</p>
              </div>
              <Link to="/notices" aria-label="View all notices" className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-blue-50 hover:text-primary">
                <ArrowRight className="h-4 w-4" />
              </Link>
            </CardHeader>
            <CardContent className="space-y-2">
              {recentNotices.length === 0 && <p className="rounded-xl bg-muted/60 px-4 py-6 text-center text-sm text-muted-foreground">No notices yet.</p>}
              {recentNotices.map((n) => (
                <div key={n.id} className="rounded-xl border border-border/60 px-4 py-3 transition-colors hover:bg-blue-50/50">
                  <div className="flex items-center gap-2">
                    <p className="min-w-0 truncate text-sm font-medium text-foreground">{n.title}</p>
                    {n.is_pinned && <Badge variant="outline" className="shrink-0 border-amber-200 bg-amber-50 text-[10px] text-amber-800">Pinned</Badge>}
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">{n.category} <span className="mx-1.5 text-border">•</span> {new Date(n.created_at).toLocaleDateString()}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
