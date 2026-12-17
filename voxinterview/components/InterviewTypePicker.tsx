"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { interviewTypePresets } from "@/constants/interview-types";
import { createInterviewFromPreset } from "@/lib/actions/general.action";

const InterviewTypePicker = () => {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const handleSelect = async (presetId: string) => {
    if (pendingId) return;

    setPendingId(presetId);
    const toastId = toast.loading(
      "Preparing questions with Gemini… this can take 10–20 seconds."
    );

    try {
      const result = await createInterviewFromPreset(presetId);

      if (!result.success || !result.interviewId) {
        toast.error(result.error || "Could not start interview", {
          id: toastId,
          duration: 8000,
        });
        return;
      }

      toast.success("Interview ready — opening call screen…", { id: toastId });
      router.push(`/interview/${result.interviewId}`);
    } catch (error) {
      console.error(error);
      toast.error(
        "Something went wrong while preparing the interview. Check your Gemini API key.",
        { id: toastId, duration: 8000 }
      );
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {interviewTypePresets.map((preset) => {
        const isLoading = pendingId === preset.id;
        return (
          <button
            key={preset.id}
            type="button"
            disabled={!!pendingId}
            onClick={() => void handleSelect(preset.id)}
            className="rounded-2xl border border-primary-200/20 bg-[#12141A] p-5 text-left transition hover:border-primary-200/50 disabled:cursor-wait disabled:opacity-70"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold text-primary-100">
                {preset.title}
              </h3>
              <span className="rounded-full bg-dark-200 px-3 py-1 text-xs text-light-100">
                {preset.type}
              </span>
            </div>
            <p className="mt-2 text-sm text-light-400">{preset.description}</p>
            <ul className="mt-4 space-y-2 text-sm text-light-100">
              {preset.bullets.map((bullet) => (
                <li key={bullet} className="flex gap-2">
                  <span className="text-primary-200">•</span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm font-semibold text-primary-200">
              {isLoading
                ? "Preparing questions… please wait"
                : "Start this interview →"}
            </p>
          </button>
        );
      })}
    </div>
  );
};

export default InterviewTypePicker;