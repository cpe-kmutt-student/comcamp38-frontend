import {
  requiredInfo,
  type ApplicantInfoValues,
} from "@/schemas/applicant-info";
import {
  ApiError,
  type Application,
  type ApplicationApi,
} from "./application-api";
import { draftQuestions } from "./draft-questions";
import { fileSlots } from "./files";

// เก็บในแท็บนี้เท่านั้น ปิดแท็บแล้วหาย อยากลองช่วงปิดรับหรือผล ให้แก้ period กับ result ในค่านี้
const KEY = "mock-application";

const empty: Application = {
  status: "draft",
  submittedAt: null,
  info: null,
  answers: [],
  files: [],
  period: { openAt: null, closeAt: null, announceAt: null, isOpen: true },
  result: null,
};

function read(): Application {
  const saved = sessionStorage.getItem(KEY);
  return saved ? { ...empty, ...JSON.parse(saved) } : empty;
}

// หน่วงให้เหมือนยิง network จริง จะได้เห็นสถานะกำลังบันทึก
async function write(change: (current: Application) => Application) {
  await new Promise((resolve) => setTimeout(resolve, 400));
  const current = read();
  if (current.status === "submitted") {
    throw new ApiError("ส่งใบสมัครไปแล้ว แก้ไขไม่ได้");
  }
  if (!current.period.isOpen) {
    throw new ApiError("ตอนนี้ไม่ได้เปิดรับสมัคร จึงบันทึกหรือส่งไม่ได้");
  }
  const next = change(current);
  sessionStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export const mockApi: ApplicationApi = {
  getApplication: async () => read(),
  getQuestions: async () => draftQuestions,

  saveInfo: ({ nationalId, ...changes }: Partial<ApplicantInfoValues>) =>
    write((current) => ({
      ...current,
      info: {
        ...current.info,
        ...Object.fromEntries(
          Object.entries(changes).map(([key, value]) => [
            key,
            value.trim() || null,
          ]),
        ),
        // เหมือน backend คือไม่ส่งเลขบัตรเต็มกลับมา
        ...(nationalId && { nationalIdLast4: nationalId.slice(-4) }),
      } as Application["info"],
    })),

  saveAnswers: (answers) =>
    write((current) => ({
      ...current,
      answers: [
        ...current.answers.filter(
          (old) => !answers.some((a) => a.questionId === old.questionId),
        ),
        ...answers,
      ],
    })),

  // จำแค่ชื่อไฟล์ จึงไม่มีตัวอย่างรูป
  uploadFile: (type, file) =>
    write((current) => ({
      ...current,
      files: [
        ...current.files.filter((old) => old.type !== type),
        {
          type,
          originalName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          updatedAt: new Date().toISOString(),
        },
      ],
    })),

  removeFile: (type) =>
    write((current) => ({
      ...current,
      files: current.files.filter((old) => old.type !== type),
    })),

  submit: () =>
    write((current) => {
      const missing = {
        info: requiredInfo.filter(
          (key) =>
            !current.info?.[key === "nationalId" ? "nationalIdLast4" : key],
        ),
        questions: draftQuestions
          .map((question) => question.id)
          .filter(
            (id) =>
              !current.answers.some(
                (a) => a.questionId === id && a.content.trim(),
              ),
          ),
        files: fileSlots
          .map((slot) => slot.type)
          .filter((type) => !current.files.some((file) => file.type === type)),
      };
      if (Object.values(missing).some((list) => list.length > 0)) {
        throw new ApiError("ใบสมัครยังไม่ครบ", missing);
      }
      return {
        ...current,
        status: "submitted",
        submittedAt: new Date().toISOString(),
      };
    }),
};
