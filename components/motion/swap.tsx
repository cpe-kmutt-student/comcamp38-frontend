"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { enter, exit } from "@/lib/motion";
import { AutoHeight } from "./auto-height";

// เปลี่ยน id เมื่อไหร่ ของเก่าจะจางออกแล้วของใหม่เลื่อนเข้า พร้อมปรับความสูงให้
// ของเก่ายังอยู่ในหน้าจนจางหมด ถ้าจะย้าย focus ให้ใช้ onEntered
export function Swap({
  id,
  children,
  onEntered,
}: {
  id: string;
  children: ReactNode;
  onEntered?: () => void;
}) {
  return (
    <AutoHeight>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: enter }}
          exit={{ opacity: 0, y: -4, transition: exit }}
          onAnimationComplete={(definition) => {
            if (
              typeof definition === "object" &&
              "y" in definition &&
              definition.y === 0
            ) {
              onEntered?.();
            }
          }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </AutoHeight>
  );
}
