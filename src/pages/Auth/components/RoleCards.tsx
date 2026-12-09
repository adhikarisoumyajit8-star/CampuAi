import {
  GraduationCap,
  Briefcase,
  ShieldCheck,
} from "lucide-react";

import type { AppRole } from "@/integrations/mongodb/types";

interface Props {
  selectedRole: AppRole;
  onChange: (role: AppRole) => void;
  disableAdminSignup?: boolean;
}

const roles = [
  {
    id: "student",
    title: "Student",
    icon: GraduationCap,
    color: "bg-blue-50 text-blue-700",
  },
  {
    id: "faculty",
    title: "Faculty",
    icon: Briefcase,
    color: "bg-sky-50 text-sky-700",
  },
  {
    id: "admin",
    title: "Admin",
    icon: ShieldCheck,
    color: "bg-amber-50 text-amber-700",
  },
] as const;

export default function RoleCards({
  selectedRole,
  onChange,
  disableAdminSignup,
}: Props) {
  return (
    <div className="grid grid-cols-3 gap-2.5 sm:gap-3">

      {roles.map((role) => {

        const Icon = role.icon;

        const disabled =
          disableAdminSignup &&
          role.id === "admin";

        const active =
          selectedRole === role.id;

        return (

          <button
            key={role.id}
            type="button"
            disabled={disabled}
            onClick={() =>
              onChange(role.id)
            }
            aria-pressed={active}
            className={`rounded-xl border px-2 py-3 transition-all sm:px-3 ${
              active
                ? "border-blue-200 bg-blue-50/80 shadow-sm ring-1 ring-blue-100"
                : "border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50"
            } ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
          >
            <span className={`mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-lg ${role.color}`}>
              <Icon className="h-[18px] w-[18px]" />
            </span>
            <p className="text-xs font-semibold text-slate-700 sm:text-sm">{role.title}</p>
          </button>

        );
      })}

    </div>
  );
}