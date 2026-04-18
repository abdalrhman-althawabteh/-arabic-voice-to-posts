"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Mic, AlertCircle } from "lucide-react";
import { TopBar } from "@/components/common/TopBar";
import { Card, CardBody } from "@/components/ui/Card";
import { RecordButton } from "@/components/recorder/RecordButton";
import { WaveformVisualizer } from "@/components/recorder/WaveformVisualizer";
import { NoteCard } from "@/components/notes/NoteCard";
import { useRecorder } from "@/components/recorder/useRecorder";
import {
  useAppStore,
  useKeys,
  useNotes,
  useProfile,
} from "@/lib/store/useAppStore";
import { useHydrated } from "@/lib/store/useHydrated";
import { transcribeAudio } from "@/lib/ai/transcribe";
import { generatePosts } from "@/lib/ai/generate";

export default function Dashboard() {
  const router = useRouter();
  const hydrated = useHydrated();
  const profile = useProfile();
  const keys = useKeys();
  const notes = useNotes();
  const addNote = useAppStore((s) => s.addNote);
  const updateNote = useAppStore((s) => s.updateNote);
  const recorder = useRecorder();
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (hydrated && !profile.onboarded) {
      router.replace("/onboarding/profile");
    }
  }, [hydrated, profile.onboarded, router]);

  if (!hydrated || !profile.onboarded) {
    return (
      <div className="min-h-screen grid place-items-center text-muted text-sm">
        Loading…
      </div>
    );
  }

  const platforms = profile.platforms.length ? profile.platforms : ["threads" as const];

  const handleClick = async () => {
    if (recorder.state === "recording") {
      try {
        const result = await recorder.stop();
        await processRecording(result.blob, result.mimeType);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Something went wrong");
      }
    } else {
      await recorder.start();
    }
  };

  const processRecording = async (blob: Blob, mimeType: string) => {
    if (!keys.openaiKey) {
      toast.error("Add your OpenAI key in Settings first.");
      return;
    }
    if (!keys.genKey) {
      toast.error("Add your generation API key in Settings first.");
      return;
    }
    setProcessing(true);
    const id = addNote({ platforms });

    try {
      const transcript = await transcribeAudio({
        blob,
        mimeType,
        openaiKey: keys.openaiKey,
      });
      updateNote(id, { transcript, status: "generating" });

      const posts = await generatePosts({
        transcript,
        profile,
        platforms,
        keys,
      });
      updateNote(id, { posts, status: "ready" });
      toast.success("Your posts are ready");
      router.push(`/notes/${id}`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong";
      updateNote(id, { status: "error", error: msg });
      toast.error(msg);
    } finally {
      setProcessing(false);
      recorder.reset();
    }
  };

  const buttonState: Parameters<typeof RecordButton>[0]["state"] =
    recorder.state === "recording"
      ? "recording"
      : recorder.state === "requesting"
        ? "requesting"
        : processing
          ? "processing"
          : recorder.state === "denied"
            ? "denied"
            : "idle";

  return (
    <div className="min-h-screen">
      <TopBar />

      <main className="mx-auto max-w-5xl px-6 sm:px-8 py-10 space-y-10">
        <section>
          <Card dots>
            <CardBody className="flex flex-col items-center text-center py-12">
              <span className="text-xs font-medium text-accent bg-accent-soft border border-accent/20 px-3 py-1 rounded-pill mb-5">
                {recorder.state === "recording"
                  ? "Recording…"
                  : processing
                    ? buttonState === "processing"
                      ? "Processing your thought"
                      : "Working on it"
                    : `Hi ${profile.name}${profile.name ? ", " : ""}ready when you are`}
              </span>

              <RecordButton state={buttonState} onClick={handleClick} />

              <p className="mt-6 text-sm text-muted">
                {recorder.state === "recording"
                  ? formatDuration(recorder.durationMs)
                  : processing
                    ? "Transcribing and writing your posts…"
                    : "Tap to record an Arabic voice note"}
              </p>

              <div className="mt-6 w-full max-w-md">
                <WaveformVisualizer
                  analyser={recorder.analyser}
                  active={recorder.state === "recording"}
                />
              </div>

              {recorder.state === "denied" ? (
                <div className="mt-6 inline-flex items-center gap-2 text-danger text-sm">
                  <AlertCircle className="size-4" />
                  Microphone access was blocked. Enable it in your browser
                  settings and try again.
                </div>
              ) : null}
            </CardBody>
          </Card>
        </section>

        <section>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-lg font-semibold tracking-tight">Your notes</h2>
            <span className="text-xs text-muted-soft">
              {notes.length} {notes.length === 1 ? "note" : "notes"}
            </span>
          </div>

          {notes.length === 0 ? (
            <Card>
              <CardBody className="py-14 text-center">
                <div className="size-12 mx-auto rounded-2xl bg-accent-soft text-accent grid place-items-center mb-4">
                  <Mic className="size-6" />
                </div>
                <h3 className="font-semibold">Record your first thought</h3>
                <p className="mt-2 text-sm text-muted max-w-sm mx-auto leading-relaxed">
                  Tap the big button and talk. Your transcript and platform
                  posts will appear here.
                </p>
              </CardBody>
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {notes.map((n) => (
                <NoteCard key={n.id} note={n} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function formatDuration(ms: number): string {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
