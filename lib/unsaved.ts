"use client";

import { useState } from "react";
import { z } from "zod";
import { useAuth } from "./use-auth";

// เก็บค่าที่พิมพ์แล้วยังไม่ได้บันทึกไว้ในเครื่อง ห้ามส่งเลขบัตรประชาชนเข้ามา
const PREFIX = "comcamp38-unsaved:";
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;

const forms = ["info", "regis", "academic"] as const;
export type UnsavedForm = (typeof forms)[number];

type Fields = Record<string, string>;

const schema = z.object({
  keptAt: z.number(),
  values: z.record(z.string(), z.string()),
  base: z.record(z.string(), z.string()), // ค่าในระบบตอนที่เริ่มแก้
});

type Kept = z.infer<typeof schema>;

const keyOf = (userId: string, form: UnsavedForm) =>
  `${PREFIX}${userId}:${form}`;

// บางเครื่องปิด storage หรือเต็ม ให้ใช้เว็บต่อได้ตามปกติ
function safely<T>(run: () => T) {
  try {
    return run();
  } catch {
    return undefined;
  }
}

function parse(text: string | null): Kept | undefined {
  const kept = safely(() => schema.parse(JSON.parse(text ?? "")));
  const age = kept && Date.now() - kept.keptAt;
  return age !== undefined && age < MAX_AGE ? kept : undefined;
}

function removeWhere(shouldRemove: (key: string) => boolean) {
  safely(() => {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(PREFIX) && shouldRemove(key)) {
        localStorage.removeItem(key);
      }
    }
  });
}

export const clearAllUnsaved = () => removeWhere(() => true);

export function clearUserUnsaved(userId: string) {
  removeWhere((key) => key.startsWith(`${PREFIX}${userId}:`));
}

function readUnsaved(userId: string, form: UnsavedForm) {
  // ลบของที่หมดอายุหรือเสียของทุกคนไปด้วย เผื่อเป็นเครื่องที่ใช้ร่วมกัน
  removeWhere((key) => !parse(localStorage.getItem(key)));
  return safely(() => parse(localStorage.getItem(keyOf(userId, form))));
}

export const listUnsaved = (userId: string) =>
  forms.filter((form) => readUnsaved(userId, form));

const changedKeys = (kept: Kept, server: Fields) =>
  Object.keys(kept.values).filter(
    (key) => key in server && kept.values[key] !== server[key],
  );

// server คือค่าล่าสุดในระบบ ช่องที่ไม่อยู่ในนั้นจะไม่ถูกกู้คืน
export function useUnsaved(
  form: UnsavedForm,
  server: Fields,
  isLocked: boolean,
) {
  const userId = useAuth().user?.id;
  const [isRestored, setIsRestored] = useState(false);
  const [kept, setKept] = useState(() => {
    if (!userId || isLocked) return undefined;
    const found = readUnsaved(userId, form);
    return found && changedKeys(found, server).length > 0 ? found : undefined;
  });

  const keys = kept ? changedKeys(kept, server) : [];

  // เก็บเฉพาะช่องที่ต่างจากที่บันทึกแล้ว ไม่มีช่องไหนต่างก็ลบทิ้ง
  function keep(changes: Partial<Fields>, saved: Fields) {
    if (!userId) return;
    const key = keyOf(userId, form);
    const names = Object.keys(changes);
    if (names.length === 0) {
      setIsRestored(false);
      safely(() => localStorage.removeItem(key));
      return;
    }
    const base = Object.fromEntries(names.map((name) => [name, saved[name]]));
    safely(() =>
      localStorage.setItem(
        key,
        JSON.stringify({ keptAt: Date.now(), values: changes, base }),
      ),
    );
  }

  // คืนค่าที่ต้องใส่กลับในฟอร์ม
  function restore(): Fields {
    setKept(undefined);
    setIsRestored(true);
    return Object.fromEntries(keys.map((key) => [key, kept!.values[key]]));
  }

  function discard() {
    setKept(undefined);
    keep({}, {});
  }

  return {
    offer:
      kept && keys.length > 0
        ? {
            keys,
            isServerNewer: keys.some((key) => kept.base[key] !== server[key]),
          }
        : undefined,
    isRestored,
    keep,
    restore,
    discard,
  };
}
