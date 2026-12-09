import {
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import AuthInput from "./AuthInput";

import type {
  CaptchaState,
} from "../types";

interface CaptchaFieldProps {
  captcha: CaptchaState;

  answer: string;

  setAnswer: (
    value: string
  ) => void;

  refresh: () => void;
}

export default function CaptchaField({
  captcha,
  answer,
  setAnswer,
  refresh,
}: CaptchaFieldProps) {
  return (
    <div className="space-y-3">

      {/* Header */}

      <div className="flex items-center gap-2">

        <ShieldCheck className="h-5 w-5 text-blue-700" />

        <h3 className="text-sm font-semibold text-slate-700">
          Security Verification
        </h3>

      </div>

      {/* Captcha Card */}

      <div
        className="rounded-xl border border-slate-200 bg-slate-50 p-4"
      >

        <div className="flex items-center justify-between">

          <div>

            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Solve the equation
            </p>

            <h2 className="mt-1 text-2xl font-semibold tracking-widest text-primary font-mono">
              {captcha.question} = ?
            </h2>

          </div>

          <Button
            type="button"
            variant="secondary"
            size="icon"
            onClick={refresh}
            className="rounded-lg border border-slate-200 bg-white hover:bg-blue-50"
          >
            <RefreshCw className="h-4 w-4 text-primary" />
          </Button>

        </div>

      </div>

      {/* Answer */}

      <AuthInput
        label="Verification Answer"
        icon={ShieldCheck}
        value={answer}
        placeholder="Enter the answer"
        onChange={setAnswer}
      />

    </div>
  );
}