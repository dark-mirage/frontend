"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import ProgressStepper from "@/components/ProgressStepper";
import StoryStream from "@/components/StoryStream";
import { loadSessionId, clearSessionId } from "@/lib/session";
import { useStoryStream } from "@/hooks/useStoryStream";
import type { Answer } from "@/types";

export default function StoryPage() {
  const router  = useRouter();
  const { story, status, error, start, reset } = useStoryStream();
  const startedRef = useRef(false);

  useEffect(() => {
    // Guard: only fire once even under React strict-mode double-invoke
    if (startedRef.current) return;

    const sessionId = loadSessionId();
    const raw       = sessionStorage.getItem("photo_memory_answers");

    if (!sessionId || !raw) {
      router.replace("/");
      return;
    }

    let answers: Answer[];
    try {
      answers = JSON.parse(raw) as Answer[];
    } catch {
      router.replace("/questions");
      return;
    }

    startedRef.current = true;
    start(sessionId, answers);
  }, [router, start]);

  const handleRetry = () => {
    startedRef.current = false;
    reset();

    const sessionId = loadSessionId();
    const raw       = sessionStorage.getItem("photo_memory_answers");

    if (!sessionId || !raw) {
      router.replace("/");
      return;
    }

    let answers: Answer[];
    try {
      answers = JSON.parse(raw) as Answer[];
    } catch {
      router.replace("/questions");
      return;
    }

    startedRef.current = true;
    start(sessionId, answers);
  };

  const handleStartOver = () => {
    clearSessionId();
    sessionStorage.removeItem("photo_memory_questions");
    sessionStorage.removeItem("photo_memory_answers");
    router.push("/");
  };

  return (
    <div className="flex flex-col gap-10">
      <ProgressStepper current="story" />

      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-2xl font-semibold text-brown">
          Ваша история
        </h1>
        <p className="text-sm text-brown-mid">
          Личное воспоминание, рассказанное вашими словами.
        </p>
      </div>

      <StoryStream
        story={story}
        status={status}
        error={error}
        onRetry={handleRetry}
      />

      {status === "done" && (
        <button
          onClick={handleStartOver}
          className="self-start text-sm text-brown-light underline underline-offset-4 hover:text-brown-mid transition-colors"
        >
          Начать заново с другим фото
        </button>
      )}
    </div>
  );
}
