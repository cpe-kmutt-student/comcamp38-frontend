import type { Question } from "@/lib/application-api";

// คำถามตัวอย่างสำหรับ mock mode จำนวนและรูปแบบคำถามจริงยังไม่สรุป
export const draftQuestions: Question[] = (
  ["academic", "regis"] as const
).flatMap((section) =>
  [1, 2, 3].map((order) => ({
    id: `mock-${section}-${order}`,
    section,
    order,
    prompt: `คำถามตัวอย่าง ${order} (รอคำถามจริง)`,
    maxScore: 10,
  })),
);
