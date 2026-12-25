"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import type { Lock } from "@/lib/period";

const lockText: Record<Lock, string> = {
  submitted: "ส่งใบสมัครแล้ว แก้ไขไม่ได้",
  before: "ยังไม่เปิดรับสมัคร ตอนนี้ยังกรอกหรือแก้ไขไม่ได้",
  closed: "ปิดรับสมัครแล้ว แก้ไขไม่ได้ ที่เห็นด้านล่างคือข้อมูลที่บันทึกไว้ล่าสุด",
};

// กรอบของทุกฟอร์มในใบสมัคร บอกเหตุผลเมื่อแก้ไขไม่ได้
export function FormFrame({
  lock,
  enterClass,
  children,
}: {
  lock: Lock | null;
  enterClass: string;
  children: ReactNode;
}) {
  const noticeRef = useRef<HTMLDivElement>(null);
  const [firstLock] = useState(lock);
  const lastLock = useRef(lock);

  // ปิดรับระหว่างที่เปิดหน้าอยู่ พาไปดูเหตุผลด้านบน
  useEffect(() => {
    if (lastLock.current === lock) return;
    lastLock.current = lock;
    if (!lock) return;
    const isReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    noticeRef.current?.focus({ preventScroll: true });
    noticeRef.current?.scrollIntoView({
      behavior: isReduced ? "auto" : "smooth",
      block: "center",
    });
  }, [lock]);

  return (
    <div className={enterClass}>
      <div
        ref={noticeRef}
        role="status"
        tabIndex={-1}
        className="outline-none"
      >
        <Reveal show={!!lock}>
          <p className="pb-6 text-sm">{lock && lockText[lock]}</p>
        </Reveal>
      </div>
      {/* key ทำให้ฟอร์มเริ่มใหม่จากข้อมูลที่บันทึกแล้ว ไม่โชว์ค่าที่ยังไม่ได้บันทึกค้างไว้ */}
      <div
        key={lock ?? "open"}
        className={lock === firstLock ? undefined : "enter"}
      >
        {children}
      </div>
    </div>
  );
}
