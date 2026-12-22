"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { enter, exit, resize } from "@/lib/motion";

// แสดงหรือซ่อนเนื้อหาโดยค่อยๆ ดันของข้างล่าง ระยะห่างให้ใส่ไว้ข้างใน children
export function Reveal({
  show,
  children,
}: {
  show: boolean;
  children: ReactNode;
}) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          className="-mx-1 overflow-clip"
          initial={{ height: 0, opacity: 0 }}
          animate={{
            height: "auto",
            opacity: 1,
            transition: { height: resize, opacity: enter },
          }}
          exit={{ height: 0, opacity: 0, transition: exit }}
        >
          {/* เว้นขอบ 4px ให้เส้น focus ไม่โดนตัด */}
          <div className="px-1 pb-1">{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
