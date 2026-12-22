"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { resize } from "@/lib/motion";

// เนื้อหาข้างในสูงขึ้นหรือเตี้ยลงเมื่อไหร่ กล่องจะค่อยๆ ปรับตาม ของข้างล่างจึงไม่กระโดด
export function AutoHeight({ children }: { children: ReactNode }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">("auto");

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const observer = new ResizeObserver(() => setHeight(content.offsetHeight));
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  return (
    // เว้นขอบ 4px ให้เส้น focus ไม่โดนตัด ชั้นนอกกันไม่ให้ margin ติดลบไปกินระยะห่างของ parent
    <div className="flow-root">
      <motion.div
        className="-m-1 overflow-clip"
        initial={false}
        animate={{ height }}
        transition={resize}
      >
        <div ref={contentRef} className="flow-root p-1">
          {children}
        </div>
      </motion.div>
    </div>
  );
}
