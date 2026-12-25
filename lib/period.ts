import type { Application, Period } from "./application-api";

export type Lock = "submitted" | "before" | "closed";

// null = แก้ไขและส่งได้
export function getLock({ status, period }: Application): Lock | null {
  if (status === "submitted") return "submitted";
  if (period.isOpen) return null;
  const open = period.openAt && Date.parse(period.openAt);
  const close = period.closeAt && Date.parse(period.closeAt);
  if (!close) return "before";
  if (!open) return "closed";
  // เทียบกับกึ่งกลางช่วงรับสมัคร นาฬิกาในเครื่องเพี้ยนไปบ้างก็ยังบอกถูก
  return Date.now() < (open + close) / 2 ? "before" : "closed";
}

const thaiTime = new Intl.DateTimeFormat("th-TH", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Asia/Bangkok",
});

export const formatThaiTime = (iso: string) => thaiTime.format(new Date(iso));

export const periodDates = ({ openAt, closeAt, announceAt }: Period) =>
  [
    { label: "เปิดรับสมัคร", at: openAt },
    { label: "ปิดรับสมัคร", at: closeAt },
    { label: "ประกาศผล", at: announceAt },
  ].flatMap(({ label, at }) => (at ? [{ label, at }] : []));
