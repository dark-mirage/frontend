"use client";

import { useRouter } from "next/navigation";
import PhotoUploader from "@/components/PhotoUploader";
import ProgressStepper from "@/components/ProgressStepper";
import type { Question } from "@/types";

export default function Home() {
  const router = useRouter();

  const handleUploadSuccess = (questions: Question[]) => {
    // Persist questions for the next page via sessionStorage
    sessionStorage.setItem("photo_memory_questions", JSON.stringify(questions));
    router.push("/questions");
  };

  return (
    <div className="flex flex-col gap-10">
      <ProgressStepper current="upload" />

      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-2xl font-semibold text-brown">
          Upload a photo
        </h1>
        <p className="text-sm text-brown-mid">
          Choose a photo that holds a memory. We&apos;ll ask you a few questions,
          then turn your answers into a personal story.
        </p>
      </div>

      <PhotoUploader onSuccess={handleUploadSuccess} />
    </div>
  );
}
