"use client";

import { Mic, Square, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

type Props = {
  state: "idle" | "requesting" | "recording" | "processing" | "denied" | "error";
  onClick: () => void;
  disabled?: boolean;
};

export function RecordButton({ state, onClick, disabled }: Props) {
  const isRecording = state === "recording";
  const isProcessing = state === "processing" || state === "requesting";

  return (
    <div className="relative inline-flex items-center justify-center">
      <AnimatePresence>
        {isRecording ? (
          <motion.span
            key="pulse"
            initial={{ opacity: 0.6, scale: 1 }}
            animate={{ opacity: 0, scale: 1.8 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
            className="absolute inset-0 rounded-full bg-accent/35"
            aria-hidden
          />
        ) : null}
      </AnimatePresence>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || isProcessing}
        aria-label={isRecording ? "Stop recording" : "Start recording"}
        className={cn(
          "relative size-24 sm:size-28 rounded-full grid place-items-center transition-all",
          "shadow-float select-none",
          "disabled:opacity-60 disabled:cursor-not-allowed",
          isRecording
            ? "bg-danger text-white"
            : "bg-accent text-white hover:bg-accent-hover hover:scale-[1.03] active:scale-[0.98]",
        )}
      >
        {isProcessing ? (
          <Loader2 className="size-9 animate-spin" />
        ) : isRecording ? (
          <Square className="size-8 fill-white" />
        ) : (
          <Mic className="size-10" />
        )}
      </button>
    </div>
  );
}
