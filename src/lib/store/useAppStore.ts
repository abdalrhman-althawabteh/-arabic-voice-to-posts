"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid";
import {
  EMPTY_KEYS,
  EMPTY_PROFILE,
  type Keys,
  type Note,
  type Platform,
  type Profile,
} from "@/lib/types";

type AppState = {
  profile: Profile;
  keys: Keys;
  notes: Note[];

  setProfile: (patch: Partial<Profile>) => void;
  setKeys: (patch: Partial<Keys>) => void;

  addNote: (initial: {
    transcript?: string;
    platforms: Platform[];
  }) => string;
  updateNote: (id: string, patch: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  deleteAllNotes: () => void;

  resetApp: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      profile: EMPTY_PROFILE,
      keys: EMPTY_KEYS,
      notes: [],

      setProfile: (patch) =>
        set((s) => ({ profile: { ...s.profile, ...patch } })),

      setKeys: (patch) =>
        set((s) => ({ keys: { ...s.keys, ...patch } })),

      addNote: ({ transcript = "", platforms }) => {
        const id = nanoid(10);
        const note: Note = {
          id,
          createdAt: Date.now(),
          transcript,
          posts: {},
          platforms,
          status: "transcribing",
        };
        set((s) => ({ notes: [note, ...s.notes] }));
        return id;
      },

      updateNote: (id, patch) =>
        set((s) => ({
          notes: s.notes.map((n) => (n.id === id ? { ...n, ...patch } : n)),
        })),

      deleteNote: (id) =>
        set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      deleteAllNotes: () => set({ notes: [] }),

      resetApp: () =>
        set({ profile: EMPTY_PROFILE, keys: EMPTY_KEYS, notes: [] }),
    }),
    {
      name: "sawt-app-v1",
      version: 3,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        profile: s.profile,
        keys: s.keys,
        notes: s.notes,
      }),
      migrate: (persisted, fromVersion) => {
        const state = (persisted as Partial<AppState>) ?? {};
        if (fromVersion < 3 && Array.isArray(state.notes)) {
          state.notes = state.notes.map((n: unknown) => {
            const note = n as Note & {
              posts?: Record<string, string | string[]>;
              mode?: string;
            };
            const posts: Partial<Record<Platform, string[]>> = {};
            if (note.posts) {
              for (const [k, v] of Object.entries(note.posts)) {
                if (Array.isArray(v)) {
                  posts[k as Platform] = v.filter(
                    (x): x is string => typeof x === "string" && x.length > 0,
                  );
                } else if (typeof v === "string" && v.length > 0) {
                  posts[k as Platform] = [v];
                }
              }
            }
            const { mode: _dropped, ...rest } = note;
            void _dropped;
            return { ...rest, posts };
          });
        }
        return state as AppState;
      },
    },
  ),
);

export function useProfile() {
  return useAppStore((s) => s.profile);
}

export function useKeys() {
  return useAppStore((s) => s.keys);
}

export function useNotes() {
  return useAppStore((s) => s.notes);
}

export function useNote(id: string | undefined) {
  return useAppStore((s) => (id ? s.notes.find((n) => n.id === id) : undefined));
}
