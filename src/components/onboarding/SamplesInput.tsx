"use client";

import { Plus, X } from "lucide-react";
import { Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function SamplesInput({
  samples,
  onChange,
  min = 1,
  max = 4,
}: {
  samples: string[];
  onChange: (next: string[]) => void;
  min?: number;
  max?: number;
}) {
  const update = (i: number, value: string) => {
    const next = [...samples];
    next[i] = value;
    onChange(next);
  };
  const remove = (i: number) => {
    onChange(samples.filter((_, idx) => idx !== i));
  };
  const add = () => {
    if (samples.length >= max) return;
    onChange([...samples, ""]);
  };

  const list = samples.length === 0 ? [""] : samples;

  return (
    <div className="space-y-3">
      {list.map((s, i) => (
        <div key={i} className="relative">
          <Textarea
            dir="rtl"
            lang="ar"
            className="font-arabic pr-12 text-[15px]"
            value={s}
            placeholder={`مثال ${i + 1} — الصق هنا منشور كتبته فعلاً بصوتك`}
            onChange={(e) => update(i, e.target.value)}
          />
          {list.length > min ? (
            <button
              type="button"
              aria-label="Remove sample"
              onClick={() => remove(i)}
              className="absolute top-3 left-3 size-8 grid place-items-center rounded-full bg-white/80 border border-border text-muted hover:text-danger hover:border-danger/40 transition-colors"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>
      ))}
      {list.length < max ? (
        <Button variant="secondary" size="sm" onClick={add}>
          <Plus className="size-4" />
          Add another sample
        </Button>
      ) : null}
    </div>
  );
}
