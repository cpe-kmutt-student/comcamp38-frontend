"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

// ปิดการเคลื่อนที่ให้คนที่ตั้ง "ลดการเคลื่อนไหว" ในเครื่อง
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
