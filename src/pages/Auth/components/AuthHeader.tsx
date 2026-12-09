import { GraduationCap } from "lucide-react";

interface Props {
  title: string;
  description: string;
}

export default function AuthHeader({
  title,
  description,
}: Props) {
  return (
    <div className="mb-6">
      <div className="mb-6 flex items-center gap-3 lg:hidden">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-amber-300">
          <GraduationCap className="h-5 w-5" />
        </div>
        <span className="text-lg font-bold tracking-tight text-primary">CampusIQ</span>
      </div>

      <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        Secure campus access
      </div>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-primary sm:text-[1.7rem]">{title}</h1>
      <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  );
}