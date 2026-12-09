import {
  GraduationCap,
  Bot,
  BarChart3,
  ClipboardCheck,
  Bell,
  FileText,
  Sparkles,
} from "lucide-react";

const FEATURES = [
  {
    icon: GraduationCap,
    title: "Student Management",
  },
  {
    icon: ClipboardCheck,
    title: "Smart Attendance",
  },
  {
    icon: Bot,
    title: "AI Assistant",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
  },
  {
    icon: Bell,
    title: "Notice Board",
  },
  {
    icon: FileText,
    title: "Assignments",
  },
];

export default function HeroSection() {
  return (
    <section className="hidden h-full flex-col justify-center py-10 lg:flex">
      <div className="mb-9 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-amber-300 shadow-lg shadow-blue-950/10">
          <GraduationCap className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xl font-bold tracking-tight text-primary">CampusIQ</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Intelligent campus platform</p>
        </div>
      </div>

      <div className="mb-8 max-w-xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-1.5 text-xs font-medium text-primary shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          A better way to run campus
        </div>
        <h1 className="text-4xl font-semibold leading-[1.14] tracking-tight text-primary xl:text-5xl">
          Every campus detail, <span className="text-blue-600">thoughtfully connected.</span>
        </h1>
        <p className="mt-4 max-w-lg text-base leading-7 text-slate-600">
          Bring students, faculty, and administrators together with one clear, intelligent workspace.
        </p>
      </div>

      <div className="grid max-w-xl grid-cols-2 gap-3">
        {FEATURES.map(({ icon: Icon, title }, index) => (
          <div
            key={title}
            className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white/90 p-3.5 shadow-[0_5px_20px_rgba(24,44,74,0.035)] transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
          >
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${index === 2 ? "bg-amber-50 text-amber-700" : "bg-blue-50 text-primary"}`}>
              <Icon className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold text-slate-700">{title}</span>
          </div>
        ))}
      </div>

      <p className="mt-8 text-xs font-medium tracking-wide text-slate-500">
        MADE FOR THE PEOPLE WHO MAKE A CAMPUS
      </p>
    </section>
  );
}