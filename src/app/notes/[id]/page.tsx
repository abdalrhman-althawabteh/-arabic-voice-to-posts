"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Loader2,
  RefreshCw,
  Trash2,
  AlertCircle,
} from "lucide-react";
import { TopBar } from "@/components/common/TopBar";
import { Card, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PlatformTabs } from "@/components/notes/PlatformTabs";
import { PostCard } from "@/components/notes/PostCard";
import {
  useAppStore,
  useKeys,
  useNote,
  useProfile,
} from "@/lib/store/useAppStore";
import { useHydrated } from "@/lib/store/useHydrated";
import { generatePosts } from "@/lib/ai/generate";
import { formatDate } from "@/lib/utils";
import type { Platform } from "@/lib/types";

export default function NoteDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const hydrated = useHydrated();
  const note = useNote(id);
  const profile = useProfile();
  const keys = useKeys();
  const updateNote = useAppStore((s) => s.updateNote);
  const deleteNote = useAppStore((s) => s.deleteNote);

  const [regenerating, setRegenerating] = useState(false);
  const [active, setActive] = useState<Platform | null>(null);

  useEffect(() => {
    if (note && !active) {
      const first =
        note.platforms.find((p) => note.posts[p]?.length) || note.platforms[0];
      if (first) setActive(first);
    }
  }, [note, active]);

  if (!hydrated) {
    return (
      <div className="min-h-screen grid place-items-center text-muted text-sm">
        Loading…
      </div>
    );
  }

  if (!note) {
    return (
      <div className="min-h-screen">
        <TopBar />
        <main className="mx-auto max-w-3xl px-6 sm:px-8 py-20 text-center">
          <h1 className="text-xl font-semibold">Note not found</h1>
          <p className="mt-2 text-muted text-sm">
            It may have been deleted or the link is wrong.
          </p>
          <Button
            className="mt-6"
            variant="secondary"
            onClick={() => router.push("/dashboard")}
          >
            <ArrowLeft className="size-4" />
            Back to dashboard
          </Button>
        </main>
      </div>
    );
  }

  const regenerate = async () => {
    if (!note.transcript.trim()) {
      toast.error("No transcript to work from.");
      return;
    }
    if (!keys.genKey) {
      toast.error("Add your generation API key in Settings.");
      return;
    }
    setRegenerating(true);
    updateNote(id, { status: "generating", error: undefined });
    try {
      const posts = await generatePosts({
        transcript: note.transcript,
        profile,
        platforms: note.platforms,
        keys,
      });
      updateNote(id, { posts, status: "ready" });
      toast.success("New versions are in");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Regeneration failed";
      updateNote(id, { status: "error", error: msg });
      toast.error(msg);
    }
    setRegenerating(false);
  };

  const remove = () => {
    if (!confirm("Delete this note?")) return;
    deleteNote(id);
    router.replace("/dashboard");
  };

  const isBusy =
    note.status === "transcribing" || note.status === "generating" || regenerating;

  return (
    <div className="min-h-screen">
      <TopBar
        crumb={
          <button
            onClick={() => router.push("/dashboard")}
            className="inline-flex items-center gap-1.5 hover:text-ink transition-colors"
          >
            <ArrowLeft className="size-4" />
            Dashboard
          </button>
        }
      />

      <main className="mx-auto max-w-3xl px-6 sm:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-muted-soft">
            {formatDate(note.createdAt)}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={regenerate}
              disabled={isBusy}
              loading={regenerating}
            >
              <RefreshCw className="size-4" />
              Regenerate
            </Button>
            <Button variant="danger" size="sm" onClick={remove}>
              <Trash2 className="size-4" />
              Delete
            </Button>
          </div>
        </div>

        {note.status === "error" ? (
          <Card className="!border-danger/40">
            <CardBody className="flex items-start gap-3">
              <AlertCircle className="size-5 text-danger mt-0.5" />
              <div className="text-sm">
                <div className="font-medium text-danger">
                  Something went wrong
                </div>
                <div className="text-muted mt-1">
                  {note.error || "Unknown error"}
                </div>
              </div>
            </CardBody>
          </Card>
        ) : null}

        <Card>
          <CardBody className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-muted">
              Transcript
              {note.status === "transcribing" ? (
                <Loader2 className="size-3.5 animate-spin text-accent" />
              ) : null}
            </div>
            <div
              dir="rtl"
              lang="ar"
              className="font-arabic text-[17px] leading-[1.9] text-ink whitespace-pre-wrap min-h-[3rem]"
            >
              {note.transcript || (
                <span className="text-muted-soft">
                  Transcribing your voice…
                </span>
              )}
            </div>
          </CardBody>
        </Card>

        {active ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <PlatformTabs
                platforms={note.platforms}
                active={active}
                onChange={setActive}
                posts={note.posts}
              />
              {note.status === "generating" ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-accent">
                  <Loader2 className="size-3 animate-spin" />
                  Writing…
                </span>
              ) : null}
            </div>
            <PostCard platform={active} slides={note.posts[active]} />
          </div>
        ) : null}
      </main>
    </div>
  );
}
