import { ArrowLeft, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

interface ForgotPasswordFormProps {
  onBackToLogin: () => void;
}

export default function ForgotPasswordForm({
  onBackToLogin,
}: ForgotPasswordFormProps) {
  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        <ShieldAlert className="mt-0.5 size-5 shrink-0" />
        <p>
          Self-service password recovery is unavailable. Contact your campus
          administrator to reset your password.
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={onBackToLogin}
      >
        <ArrowLeft className="mr-2 size-4" />
        Back to sign in
      </Button>
    </div>
  );
}
