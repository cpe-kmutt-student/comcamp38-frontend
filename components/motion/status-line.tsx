"use client";

import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { enter, exit } from "@/lib/motion";
import { AutoHeight } from "./auto-height";

// ข้อความสถานะหรือ error จองที่ไว้หนึ่งบรรทัด หน้าจึงไม่ขยับตอนข้อความขึ้น ถ้ายาวกว่านั้นจะค่อยๆ ขยาย
export function StatusLine({
  id,
  message,
  isError = false,
}: {
  id?: string;
  message?: string | null | false;
  isError?: boolean;
}) {
  return (
    <div
      id={id}
      role={isError ? "alert" : "status"}
      className={cn("text-sm", isError && "text-destructive")}
    >
      <AutoHeight>
        <div className="min-h-5">
          <AnimatePresence mode="wait" initial={false}>
            {message && (
              <motion.p
                key={message}
                initial={{
                  opacity: 0,
                  x: isError ? -6 : 0,
                  y: isError ? 0 : 4,
                }}
                animate={{ opacity: 1, x: 0, y: 0, transition: enter }}
                exit={{ opacity: 0, transition: exit }}
              >
                {message}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </AutoHeight>
    </div>
  );
}
