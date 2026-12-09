// import { Card, CardContent } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";

// import AuthHeader from "./components/AuthHeader";
// // import RoleSelector from "./components/RoleSelector";
// import RoleCards from "./components/RoleCards";
// import LoginForm from "./components/LoginForm";
// import SignupForm from "./components/SignupForm";
// import ForgotPasswordForm from "./components/ForgotPasswordForm";
// import HeroSection from "./components/HeroSection";
// // import AuthHero from "./components/AuthHero";
// import BackgroundBlobs from "./components/BackgroundBlobs";
// import { useAuthForm } from "./hooks/useAuthForm";
// import AuthTabs from "./components/AuthTabs";

// export default function AuthPage() {

//   const {
//     isLogin,
//     isSignup,
//     isForgot,
//     selectedRole,
//     setSelectedRole,
//     form,
//     updateField,
//     departments,
//     loading,
//     captcha,
//     switchMode,
//     handleSubmit,
//   } = useAuthForm();

//   const title =
//     isLogin
//       ? "Welcome Back"
//       : isSignup
//         ? "Create Account"
//         : "Reset Password";

//   const description =
//     isLogin
//       ? "Sign in to continue."
//       : isSignup
//         ? "Create your CampusIQ account."
//         : "Reset your password.";

//   return (

//     <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-900 to-blue-900">

//       <BackgroundBlobs />

//       <div className="relative z-10 max-w-7xl mx-auto px-6 py-10">

//         <div className="grid lg:grid-cols-2 gap-10 items-center min-h-[90vh]">

//           {/* LEFT */}
//           <HeroSection />
//           {/* <AuthHero /> */}

//           {/* RIGHT */}

//           <Card
//             className="
//     w-full
//     max-w-xl
//     mx-auto
//     border
//     border-white/20
//     rounded-3xl
//     bg-white/10
//     backdrop-blur-2xl
//     shadow-[0_20px_80px_rgba(0,0,0,0.35)]
// "
//           >

//             <CardContent className="p-10 text-white">
//               <AuthHeader
//                 title={title}
//                 description={description}
//               />

//               {/* ==========================
//               LOGIN / REGISTER
//           ========================== */}

//               {/* <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1 mb-6">

//                 <Button
//                   className="h-11 rounded-xl"

//                   type="button"

//                   variant={
//                     isLogin
//                       ? "default"
//                       : "outline"
//                   }

//                   onClick={() =>
//                     switchMode("login")
//                   }

//                 >

//                   Login

//                 </Button>

//                 <Button
//                   className="h-11 rounded-xl"

//                   type="button"

//                   variant={
//                     isSignup
//                       ? "default"
//                       : "outline"
//                   }

//                   disabled={
//                     selectedRole === "admin"
//                   }

//                   onClick={() =>
//                     switchMode("signup")
//                   }

//                 >

//                   Register

//                 </Button>

//               </div> */}
//               <AuthTabs
//   isLogin={isLogin}
//   isSignup={isSignup}
//   selectedRole={selectedRole}
//   switchMode={switchMode}
// />
//               <RoleCards
//                 // <RoleSelector

//                 selectedRole={
//                   selectedRole
//                 }

//                 onChange={
//                   setSelectedRole
//                 }

//                 disableAdminSignup={
//                   isSignup
//                 }

//               />

//               <form
//                 onSubmit={
//                   handleSubmit
//                 }
//                 className="mt-8"
//               >
//                 {isLogin && (
//                   <LoginForm
//                     form={form}
//                     loading={loading}
//                     updateField={updateField}
//                     onForgotPassword={() =>
//                       switchMode("forgot")
//                     }
//                   />
//                 )}

//                 {isSignup && (
//                   <SignupForm
//                     form={form}
//                     updateField={updateField}
//                     selectedRole={selectedRole}
//                     departments={departments}
//                     loading={loading}
//                     captcha={captcha}
//                   />
//                 )}

//                 {isForgot && (
//                   <ForgotPasswordForm
//                     form={form}
//                     loading={loading}
//                     updateField={updateField}
//                     captcha={captcha}
//                   />
//                 )}

//               </form>

//             </CardContent>

//           </Card>

//         </div>

//       </div>

//     </div>

//   );

// }



// import { Card, CardContent } from "@/components/ui/card";

// import AuthHeader from "./components/AuthHeader";
// import RoleCards from "./components/RoleCards";
// import LoginForm from "./components/LoginForm";
// import SignupForm from "./components/SignupForm";
// import ForgotPasswordForm from "./components/ForgotPasswordForm";
// import HeroSection from "./components/HeroSection";
// import BackgroundBlobs from "./components/BackgroundBlobs";
// import { useAuthForm } from "./hooks/useAuthForm";
// import AuthTabs from "./components/AuthTabs";

// export default function AuthPage() {
//   const {
//     isLogin,
//     isSignup,
//     isForgot,
//     selectedRole,
//     setSelectedRole,
//     form,
//     updateField,
//     departments,
//     loading,
//     captcha,
//     switchMode,
//     handleSubmit,
//     handleExploreDemo,
//   } = useAuthForm();

//   const title =
//     isLogin
//       ? "Welcome Back"
//       : isSignup
//       ? "Create Account"
//       : "Reset Password";

//   const description =
//     isLogin
//       ? "Sign in to continue."
//       : isSignup
//       ? "Create your CampusIQ account."
//       : "Reset your password.";

//   return (
//     <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-900 to-blue-900">
//       <BackgroundBlobs />

//       <div className="relative z-10 mx-auto max-w-7xl px-6 py-10">
//         <div className="grid min-h-[90vh] items-center gap-10 lg:grid-cols-2">
//           <HeroSection />

//           <Card className="mx-auto w-full max-w-xl rounded-3xl border border-white/20 bg-white/10 shadow-[0_20px_80px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
//             <CardContent className="p-10 text-white">
//               <AuthHeader
//                 title={title}
//                 description={description}
//               />

//               <AuthTabs
//                 isLogin={isLogin}
//                 isSignup={isSignup}
//                 selectedRole={selectedRole}
//                 switchMode={switchMode}
//               />

//               <RoleCards
//                 selectedRole={selectedRole}
//                 onChange={setSelectedRole}
//                 disableAdminSignup={isSignup}
//               />

//               <form onSubmit={handleSubmit} className="mt-8">
//                 {isLogin && (
//                   <LoginForm
//                     form={form}
//                     loading={loading}
//                     updateField={updateField}
//                     onForgotPassword={() => switchMode("forgot")}
//                     onExploreDemo={handleExploreDemo}
//                   />
//                 )}

//                 {isSignup && (
//                   <SignupForm
//                     form={form}
//                     updateField={updateField}
//                     selectedRole={selectedRole}
//                     departments={departments}
//                     loading={loading}
//                     captcha={captcha}
//                   />
//                 )}

//                 {isForgot && (
//                   <ForgotPasswordForm
//                     form={form}
//                     loading={loading}
//                     updateField={updateField}
//                     captcha={captcha}
//                   />
//                 )}
//               </form>
//             </CardContent>
//           </Card>
//         </div>
//       </div>
//     </div>
//   );
// }








import { Card, CardContent } from "@/components/ui/card";

import AuthHeader from "./components/AuthHeader";
import RoleCards from "./components/RoleCards";
import LoginForm from "./components/LoginForm";
import SignupForm from "./components/SignupForm";
import ForgotPasswordForm from "./components/ForgotPasswordForm";
import HeroSection from "./components/HeroSection";
import BackgroundBlobs from "./components/BackgroundBlobs";
import { useAuthForm } from "./hooks/useAuthForm";
import AuthTabs from "./components/AuthTabs";

export default function AuthPage() {
  const {
    isLogin,
    isSignup,
    isForgot,
    selectedRole,
    setSelectedRole,
    form,
    updateField,
    departments,
    loading,
    captcha,
    switchMode,
    handleSubmit,
    handleExploreDemo,
  } = useAuthForm();

  const title = isLogin
    ? "Welcome back"
    : isSignup
      ? "Create your account"
      : "Reset your password";

  const description = isLogin
    ? "Sign in to continue to your campus workspace."
    : isSignup
      ? "Join your campus community on CampusIQ."
      : "Enter your details to securely reset your password.";

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#f7f9fc] text-foreground">
      <BackgroundBlobs />

      <div className="relative z-10 mx-auto grid min-h-screen max-w-[1440px] grid-cols-1 items-center gap-6 px-4 py-5 sm:px-8 sm:py-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(420px,0.95fr)] lg:gap-10 lg:px-12 lg:py-10 xl:gap-16">
        <HeroSection />

        <Card className="mx-auto w-full max-w-[540px] rounded-[1.6rem] border border-slate-200/80 bg-white shadow-[0_24px_70px_rgba(27,48,82,0.1)]">
          <CardContent className="p-5 sm:p-8 lg:p-9">
            <AuthHeader title={title} description={description} />

            <AuthTabs
              isLogin={isLogin}
              isSignup={isSignup}
              selectedRole={selectedRole}
              switchMode={switchMode}
            />

            {!isForgot && (
              <RoleCards
                selectedRole={selectedRole}
                onChange={setSelectedRole}
                disableAdminSignup={isSignup}
              />
            )}

            <form onSubmit={handleSubmit} className={isForgot ? "mt-2" : "mt-5"}>
              {isLogin && (
                <LoginForm
                  form={form}
                  loading={loading}
                  updateField={updateField}
                  onForgotPassword={() => switchMode("forgot")}
                  onExploreDemo={handleExploreDemo}
                />
              )}

              {isSignup && (
                <SignupForm
                  form={form}
                  updateField={updateField}
                  selectedRole={selectedRole}
                  departments={departments}
                  loading={loading}
                  captcha={captcha}
                />
              )}

              {isForgot && (
                <ForgotPasswordForm
                  form={form}
                  loading={loading}
                  updateField={updateField}
                  captcha={captcha}
                />
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}