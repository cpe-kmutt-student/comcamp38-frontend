import type { CampSettings } from "@/lib/staff-api";

export const dateKeys = ["openAt", "closeAt", "announceAt"] as const;
export type DateKey = (typeof dateKeys)[number];
export type Dates = Pick<CampSettings, DateKey>;

const BANGKOK_OFFSET = 7 * 60 * 60_000; // ไทยไม่มีเวลาออมแสง ห่างจาก UTC คงที่

// ค่าของช่อง datetime-local ไม่มีโซนเวลา ให้ถือเป็นเวลาไทยเสมอ
export function toInputValue(iso: string | null) {
  if (!iso) return "";
  return new Date(Date.parse(iso) + BANGKOK_OFFSET).toISOString().slice(0, 16);
}

// คืน undefined ถ้าปีผิด เช่น พิมพ์เป็น พ.ศ.
export function toIso(value: string) {
  if (!value) return null;
  const year = Number(value.split("-")[0]);
  const date = new Date(`${value}+07:00`);
  if (!(year >= 2020 && year <= 2100) || Number.isNaN(date.getTime())) {
    return undefined;
  }
  return date.toISOString();
}

export type DateErrors = Partial<Record<DateKey, string>>;

// กฎเดียวกับ settings.service.ts ของ backend
export function checkOrder({ openAt, closeAt, announceAt }: Dates): DateErrors {
  const [open, close, announce] = [openAt, closeAt, announceAt].map(
    (iso) => iso && Date.parse(iso),
  );
  if (open && close && open >= close) {
    return { closeAt: "เวลาปิดรับต้องอยู่หลังเวลาเปิดรับ" };
  }
  if (announce && !close) {
    return { closeAt: "ต้องตั้งเวลาปิดรับก่อน จึงตั้งเวลาประกาศผลได้" };
  }
  if (announce && close && announce < close) {
    return { announceAt: "เวลาประกาศผลต้องไม่ก่อนเวลาปิดรับ" };
  }
  return {};
}

function isOpenAt({ openAt, closeAt }: Dates, now: number) {
  return (
    (!openAt || Date.parse(openAt) <= now) &&
    (!closeAt || now < Date.parse(closeAt))
  );
}

// ผลที่เกิดทันทีหลังบันทึก ต้องถามก่อน
export function getEffects(settings: CampSettings, next: Dates) {
  const now = Date.now();
  // isOpen โหลดมาก่อนหน้านี้ อาจเพิ่งถึงเวลาเปิดรับ จึงคิดใหม่ด้วย
  const wasOpen = settings.isOpen || isOpenAt(settings, now);
  return {
    closes: wasOpen && !isOpenAt(next, now),
    announces:
      !settings.isAnnounced &&
      !!next.announceAt &&
      Date.parse(next.announceAt) <= now,
  };
}
