// import { Button } from "@/components/ui/button";

// interface Props {
//   isLogin: boolean;
//   isSignup: boolean;
//   onLogin: () => void;
//   onSignup: () => void;
// }

// export default function AuthTabs({
//   isLogin,
//   isSignup,
//   onLogin,
//   onSignup,
// }: Props) {
//   return (
//     <div className="rounded-2xl bg-slate-100 p-1 grid grid-cols-2">

//       <Button
//         type="button"
//         onClick={onLogin}
//         className={`
//           h-12
//           rounded-xl
//           transition-all
//           ${
//             isLogin
//               ? ""
//               : "bg-transparent text-slate-600 hover:bg-slate-200"
//           }
//         `}
//       >
//         Login
//       </Button>

//       <Button
//         type="button"
//         onClick={onSignup}
//         className={`
//           h-12
//           rounded-xl
//           transition-all
//           ${
//             isSignup
//               ? ""
//               : "bg-transparent text-slate-600 hover:bg-slate-200"
//           }
//         `}
//       >
//         Register
//       </Button>

//     </div>
//   );
// }

import { Button } from "@/components/ui/button";

interface AuthTabsProps {
  isLogin: boolean;
  isSignup: boolean;
  selectedRole: "student" | "faculty" | "admin";
  switchMode: (mode: "login" | "signup") => void;
}

export default function AuthTabs({
  isLogin,
  isSignup,
  selectedRole,
  switchMode,
}: AuthTabsProps) {
  return (
    <div
      className="mb-5 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100/80 p-1"
    >
      <Button
        type="button"
        onClick={() => switchMode("login")}
        className={`h-10 rounded-lg text-sm font-semibold transition-all ${
          isLogin
            ? "bg-white text-primary shadow-sm"
            : "bg-transparent text-slate-500 hover:bg-white/70 hover:text-primary"
        }`}
      >
        Login
      </Button>

      <Button
        type="button"
        disabled={selectedRole === "admin"}
        onClick={() => switchMode("signup")}
        className={`h-10 rounded-lg text-sm font-semibold transition-all ${
          isSignup
            ? "bg-white text-primary shadow-sm"
            : "bg-transparent text-slate-500 hover:bg-white/70 hover:text-primary"
        }`}
      >
        Register
      </Button>
    </div>
  );
}