"use client";

import { useCallback, useRef, useState } from "react";
import { ImagePlus, Loader2, AlertCircle } from "lucide-react";
import { uploadPhoto } from "@/lib/api";
import { saveSessionId } from "@/lib/session";
import type { Question } from "@/types";

const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB — mirrors backend limit

interface Props {
  onSuccess: (questions: Question[]) => void;
}

export default function PhotoUploader({ onSuccess }: Props) {
  const [preview, setPreview]     = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  const validate = (file: File): string | null => {
    if (!ACCEPTED_TYPES.has(file.type)) return "Only JPEG, PNG, WebP, or GIF files are supported.";
    if (file.size > MAX_BYTES)          return "File exceeds the 10 MB limit.";
    return null;
  };

  const handleFile = useCallback(async (file: File) => {
    const validationError = validate(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setPreview(URL.createObjectURL(file));
    setLoading(true);

    try {
      const { session_id, questions } = await uploadPhoto(file);
      saveSessionId(session_id);
      onSuccess(questions);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Upload failed. Please try again.";
      setError(message);
      setPreview(null);
    } finally {
      setLoading(false);
    }
  }, [onSuccess]);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    // Reset so the same file can be re-selected after an error
    e.target.value = "";
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true);  };
  const onDragLeave = ()                     => setIsDragging(false);

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      {/* Drop zone */}
      <button
        type="button"
        onClick={() => !loading && inputRef.current?.click()}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        disabled={loading}
        aria-label="Upload a photo"
        className={[
          "relative flex flex-col items-center justify-center w-full rounded-2xl border-2 border-dashed",
          "transition-colors cursor-pointer select-none overflow-hidden",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sepia",
          isDragging
            ? "border-sepia-muted bg-tan/30"
            : "border-tan bg-cream hover:border-tan-dark hover:bg-parchment",
          loading ? "cursor-not-allowed opacity-70" : "",
          preview ? "aspect-[4/3]" : "aspect-[4/3] min-h-[240px]",
        ].join(" ")}
      >
        {preview ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={preview}
            alt="Selected photo preview"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-3 p-8 text-center">
            <ImagePlus className="h-10 w-10 text-brown-light" strokeWidth={1.5} />
            <div>
              <p className="text-sm font-medium text-brown-mid">
                Drop a photo here, or click to browse
              </p>
              <p className="mt-1 text-xs text-brown-light">
                JPEG, PNG, WebP, GIF — up to 10 MB
              </p>
            </div>
          </div>
        )}

        {/* Loading overlay */}
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-cream/80 backdrop-blur-sm">
            <Loader2 className="h-8 w-8 animate-spin text-sepia" />
            <p className="text-sm font-medium text-brown-mid">Analysing your photo…</p>
          </div>
        )}
      </button>

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only"
        onChange={onInputChange}
        aria-hidden="true"
      />

      {/* Error message */}
      {error && (
        <div role="alert" className="flex items-start gap-2 w-full rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
