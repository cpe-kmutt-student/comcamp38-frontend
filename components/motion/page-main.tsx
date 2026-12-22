"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

let isFirstPage = true;

// ใช้แทน <main> ทุกหน้า เนื้อหาไล่ขึ้นมาเฉพาะตอนเปิดเว็บครั้งแรก เปลี่ยนหน้าหลังจากนั้นขึ้นทันที
export function PageMain({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const [shouldEnter] = useState(isFirstPage);

  useEffect(() => {
    isFirstPage = false;
  }, []);

  return (
    <main
      className={cn(
        "mx-auto w-full flex-1 px-4",
        shouldEnter && "enter-stagger",
        className,
      )}
    >
      {children}
    </main>
  );
}
