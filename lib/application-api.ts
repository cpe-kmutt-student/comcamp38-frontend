import type { ApplicantInfoValues } from "@/schemas/applicant-info";
import { mockApi } from "./application-mock";
import type { FileType } from "./files";

// ข้อตกลงกับ backend อยู่ใน docs/application-api.md ของ repo backend
export type QuestionSection = "academic" | "regis";

export type Question = {
  id: string;
  section: QuestionSection;
  order: number;
  prompt: string;
  maxScore: number;
};

export type ApplicationInfo = Record<
  Exclude<keyof ApplicantInfoValues, "nationalId">,
  string | null
> & { nationalIdLast4: string | null };

export type Answer = { questionId: string; content: string };

export type ApplicationFile = {
  type: FileType;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  updatedAt: string;
};

// เวลาเป็น ISO ส่วน isOpen ให้ backend คิด เพราะนาฬิกาในเครื่องน้องอาจเพี้ยน
export type Period = {
  openAt: string | null;
  closeAt: string | null;
  announceAt: string | null;
  isOpen: boolean;
};

export type ApplicationResult = "pending" | "passed" | "reserved" | "failed";

export type Application = {
  status: "draft" | "submitted";
  submittedAt: string | null;
  info: ApplicationInfo | null;
  answers: Answer[];
  files: ApplicationFile[];
  period: Period;
  result: ApplicationResult | null; // null = ยังไม่ประกาศ
};

export type Missing = {
  info: (keyof ApplicantInfoValues)[];
  questions: string[];
  files: FileType[];
};

// message เป็นข้อความที่แสดงให้ผู้ใช้เห็นได้เลย
export class ApiError extends Error {
  constructor(
    message: string,
    readonly missing?: Missing,
  ) {
    super(message);
  }
}

export type ApplicationApi = {
  getApplication: () => Promise<Application>;
  getQuestions: () => Promise<Question[]>;
  saveInfo: (changes: Partial<ApplicantInfoValues>) => Promise<Application>;
  saveAnswers: (answers: Answer[]) => Promise<Application>;
  uploadFile: (type: FileType, file: File) => Promise<Application>;
  removeFile: (type: FileType) => Promise<Application>;
  submit: () => Promise<Application>;
};

export const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:3001";

const statusMessages: Record<number, string> = {
  400: "ข้อมูลบางช่องไม่ถูกต้อง ตรวจแล้วลองใหม่",
  403: "ตอนนี้ไม่ได้เปิดรับสมัคร จึงบันทึกหรือส่งไม่ได้",
  401: "หมดเวลาเข้าสู่ระบบ กรุณาเข้าสู่ระบบใหม่",
  429: "มีการใช้งานถี่เกินไป รอสักครู่แล้วลองใหม่",
  409: "ส่งใบสมัครไปแล้ว แก้ไขไม่ได้",
  413: "ไฟล์ใหญ่เกิน 10 MB กรุณาลดขนาดไฟล์หรือเลือกไฟล์อื่น",
  415: "ใช้ไฟล์ชนิดนี้ไม่ได้ กรุณาเลือกไฟล์อื่น",
};

// messages ใช้แทนข้อความกลางของบาง status
export async function request<T>(
  method: string,
  path: string,
  body?: object,
  messages?: Record<number, string>,
) {
  const isForm = body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(`${baseUrl}/api${path}`, {
      method,
      credentials: "include",
      headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: isForm ? body : body && JSON.stringify(body),
      signal: AbortSignal.timeout(isForm ? 180_000 : 15_000),
    });
    if (response.ok) return (await response.json()) as T;
  } catch {
    throw new ApiError("เชื่อมต่อระบบไม่ได้ ลองใหม่อีกครั้ง");
  }

  const { missing } = await response.json().catch(() => ({}));
  throw new ApiError(
    missing
      ? "ใบสมัครยังไม่ครบ"
      : (messages?.[response.status] ??
          statusMessages[response.status] ??
          "ระบบมีปัญหา ลองใหม่อีกครั้ง"),
    missing,
  );
}

const realApi: ApplicationApi = {
  getApplication: () => request("GET", "/application"),
  getQuestions: () => request("GET", "/application/questions"),
  saveInfo: (changes) => request("PATCH", "/application/info", changes),
  saveAnswers: (answers) => request("PUT", "/application/answers", { answers }),
  uploadFile: (type, file) => {
    const form = new FormData();
    form.set("file", file);
    return request("PUT", `/application/files/${type}`, form, {
      400: "เปิดไฟล์นี้ไม่ได้ ไฟล์อาจเสีย กรุณาเลือกไฟล์อื่น",
    });
  },
  removeFile: (type) => request("DELETE", `/application/files/${type}`),
  submit: () => request("POST", "/application/submit"),
};

export const applicationApi =
  process.env.NEXT_PUBLIC_USE_MOCK === "true" ? mockApi : realApi;

export type ApplicationData = {
  application: Application;
  questions: Question[];
};

export async function loadApplicationData(): Promise<ApplicationData> {
  const [application, questions] = await Promise.all([
    applicationApi.getApplication(),
    applicationApi.getQuestions(),
  ]);
  return { application, questions };
}

export function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : "ระบบมีปัญหา ลองใหม่อีกครั้ง";
}
