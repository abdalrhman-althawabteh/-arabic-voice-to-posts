"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Card, CardBody } from "@/components/ui/Card";
import {
  PLATFORM_LABELS,
  PLATFORM_LIMITS,
  type Platform,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export function PostCard({
  platform,
  slides,
}: {
  platform: Platform;
  slides: string[] | undefined;
}) {
  if (!slides || slides.length === 0) {
    return (
      <Card>
        <CardBody className="py-12 text-center text-sm text-muted">
          No post generated for {PLATFORM_LABELS[platform]}.
        </CardBody>
      </Card>
    );
  }

  if (slides.length === 1) {
    return <SingleCard platform={platform} content={slides[0]} />;
  }

  return <SequenceCard platform={platform} slides={slides} />;
}

function SingleCard({
  platform,
  content,
}: {
  platform: Platform;
  content: string;
}) {
  const limit = PLATFORM_LIMITS[platform];
  const len = content.length;
  const overLimit = len > limit;

  return (
    <Card>
      <CardBody className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-medium text-muted">
            {PLATFORM_LABELS[platform]}
          </div>
          <div
            className={cn(
              "text-xs",
              overLimit ? "text-danger" : "text-muted-soft",
            )}
          >
            {len} / {limit}
          </div>
        </div>

        <div
          dir="rtl"
          lang="ar"
          className="font-arabic text-[17px] leading-[1.85] text-ink whitespace-pre-wrap"
        >
          {content}
        </div>

        <div className="flex items-center justify-end pt-2 border-t border-border/70">
          <CopyButton value={content} />
        </div>
      </CardBody>
    </Card>
  );
}

function SequenceCard({
  platform,
  slides,
}: {
  platform: Platform;
  slides: string[];
}) {
  const limit = PLATFORM_LIMITS[platform];
  const joined = slides.join("\n\n");

  const sequenceLabel =
    platform === "instagram_story"
      ? `${slides.length}-slide story sequence`
      : `${slides.length}-post thread`;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <div className="text-sm font-medium text-muted">
          {PLATFORM_LABELS[platform]}{" "}
          <span className="text-muted-soft">· {sequenceLabel}</span>
        </div>
        <CopyButton
          value={joined}
          label="Copy all"
          copiedLabel="Copied all"
        />
      </div>

      {slides.map((s, i) => {
        const len = s.length;
        const overLimit = len > limit;
        return (
          <Card key={i}>
            <CardBody className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-medium text-muted-soft">
                  {platform === "instagram_story" ? "Slide" : "Post"} {i + 1}
                </div>
                <div
                  className={cn(
                    "text-xs",
                    overLimit ? "text-danger" : "text-muted-soft",
                  )}
                >
                  {len} / {limit}
                </div>
              </div>
              <div
                dir="rtl"
                lang="ar"
                className="font-arabic text-[16px] leading-[1.85] text-ink whitespace-pre-wrap"
              >
                {s}
              </div>
              <div className="flex items-center justify-end pt-2 border-t border-border/70">
                <CopyButton value={s} />
              </div>
            </CardBody>
          </Card>
        );
      })}
    </div>
  );
}

function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Copied");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Couldn't copy");
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:text-accent-hover transition-colors"
    >
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      {copied ? copiedLabel : label}
    </button>
  );
}
