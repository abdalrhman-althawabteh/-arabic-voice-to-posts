"use client";

export async function transcribeAudio({
  blob,
  mimeType,
  openaiKey,
  language = "ar",
}: {
  blob: Blob;
  mimeType: string;
  openaiKey: string;
  language?: string;
}): Promise<string> {
  const form = new FormData();
  const ext = mimeType.includes("webm")
    ? "webm"
    : mimeType.includes("mp4")
      ? "m4a"
      : "webm";
  form.append("file", blob, `audio.${ext}`);
  form.append("language", language);

  const res = await fetch("/api/transcribe", {
    method: "POST",
    headers: { Authorization: `Bearer ${openaiKey}` },
    body: form,
  });
  const data = (await res.json().catch(() => ({}))) as {
    transcript?: string;
    error?: string;
  };
  if (!res.ok || !data.transcript) {
    throw new Error(data.error || `Transcription failed (${res.status})`);
  }
  return data.transcript;
}
