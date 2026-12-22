import type { Transition } from "motion/react";

// ค่ากลางของอนิเมชันทั้งเว็บ ให้ตรงกับ --ease-* และ --duration-* ใน globals.css
export const enter: Transition = { duration: 0.3, ease: [0.05, 0.7, 0.1, 1] };
export const exit: Transition = { duration: 0.18, ease: [0.3, 0, 1, 1] };
export const resize: Transition = { duration: 0.3, ease: [0.2, 0, 0, 1] };
