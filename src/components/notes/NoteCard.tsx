"use client";

import Link from "next/link";
import { AlertCircle, Check, Clock3, Loader2 } from "lucide-react";
import { Card, CardBody } from "@/components/ui/Card";
import {
  PLATFORM_SHORT,
  type Note,
} from "@/lib/types";
import { formatDate, truncate } from "@/lib/utils";

export function NoteCard({ note }: { note: Note }) {
  const postCount = Object.values(note.posts).filter(
    (v) => v && v.length > 0,
  ).length;
  const hasTranscript = note.transcript.trim().length > 0;

  return (
    <Link href={`/notes/${note.id}`} className="block group">
      <Card className="transition-all group-hover:-translate-y-0.5 group-hover:shadow-float/60">
        <CardBody className="space-y-3">
          <div className="flex items-center justify-between text-xs text-muted">
            <StatusBadge note={note} />
            <span className="inline-flex items-center gap-1">
              <Clock3 className="size-3" />
              {formatDate(note.createdAt)}
            </span>
          </div>

          <p
            dir="rtl"
            lang="ar"
            className="font-arabic text-[15px] leading-relaxed text-ink/90 min-h-[3.5rem]"
          >
            {hasTranscript
              ? truncate(note.transcript, 140)
              : note.status === "transcribing"
                ? "…"
                : "(no transcript)"}
          </p>

          <div className="flex items-center justify-between text-xs">
            <div className="flex flex-wrap gap-1.5">
              {note.platforms.map((p) => {
                const slides = note.posts[p];
                const count = slides?.length ?? 0;
                const done = count > 0;
                return (
                  <span
                    key={p}
                    className={
                      done
                        ? "inline-flex items-center gap-1 px-2 py-0.5 rounded-pill bg-accent-soft text-accent border border-accent/20"
                        : "inline-flex items-center gap-1 px-2 py-0.5 rounded-pill bg-card text-muted-soft border border-border"
                    }
                  >
                    {done ? <Check className="size-3" /> : null}
                    {PLATFORM_SHORT[p]}
                    {count > 1 ? ` · ${count}` : ""}
                  </span>
                );
              })}
            </div>
            <span className="text-muted-soft">
              {postCount}/{note.platforms.length}
            </span>
          </div>
        </CardBody>
      </Card>
    </Link>
  );
}

function StatusBadge({ note }: { note: Note }) {
  if (note.status === "transcribing")
    return (
      <span className="inline-flex items-center gap-1 text-accent">
        <Loader2 className="size-3 animate-spin" />
        Transcribing
      </span>
    );
  if (note.status === "generating")
    return (
      <span className="inline-flex items-center gap-1 text-accent">
        <Loader2 className="size-3 animate-spin" />
        Writing posts
      </span>
    );
  if (note.status === "error")
    return (
      <span className="inline-flex items-center gap-1 text-danger">
        <AlertCircle className="size-3" />
        Failed
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 text-muted">
      <Check className="size-3 text-accent" />
      Ready
    </span>
  );
}
