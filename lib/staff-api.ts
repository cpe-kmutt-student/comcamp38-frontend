import {
  baseUrl,
  request,
  type ApplicationFile,
  type ApplicationInfo,
  type ApplicationResult,
  type Period,
  type Question,
  type QuestionSection,
} from "./application-api";
import type { ApplicantInfoValues } from "@/schemas/applicant-info";
import type { UserRole } from "./use-auth";

// ข้อตกลงกับ backend อยู่ใน docs/staff-api.md ของ repo backend
export type ReviewStatus = "pending" | "approved" | "needs_fix";
export type StaffRole = Exclude<UserRole, "user">;

export const reviewLabels: Record<ReviewStatus, string> = {
  pending: "รอตรวจ",
  approved: "ข้อมูลถูกต้อง",
  needs_fix: "ต้องแก้",
};

export const resultLabels: Record<ApplicationResult, string> = {
  pending: "ยังไม่ตัดสิน",
  passed: "ผ่าน",
  reserved: "สำรอง",
  failed: "ไม่ผ่าน",
};

export const sectionLabels: Record<QuestionSection, string> = {
  regis: "คำถามลงทะเบียน",
  academic: "คำถามวิชาการ",
};

export const roleLabels: Record<StaffRole, string> = {
  staff: "ทีมงาน ดูยอดได้อย่างเดียว",
  regis: "ฝ่ายทะเบียน ตรวจใบสมัคร",
  academic: "ฝ่ายวิชาการ ตรวจข้อสอบ",
  admin: "ผู้ดูแลระบบ ทำได้ทุกอย่าง",
};

export type Stats = {
  users: number;
  draft: number;
  submitted: number;
  review: Record<ReviewStatus, number>;
  submittedByGrade: { grade: string | null; count: number }[];
};

export type ApplicationFilters = {
  search: string;
  status: "" | "draft" | "submitted";
  reviewStatus: "" | ReviewStatus;
  result: "" | ApplicationResult;
  page: number;
};

export type ApplicationRow = {
  id: string;
  status: "draft" | "submitted";
  submittedAt: string | null;
  reviewStatus: ReviewStatus;
  result: ApplicationResult;
  user: { email: string };
  info: Pick<
    ApplicationInfo,
    "firstNameTh" | "lastNameTh" | "nickname" | "school" | "grade" | "phone"
  > | null;
};

export type ApplicationList = {
  total: number;
  page: number;
  pageSize: number;
  items: ApplicationRow[];
};

export type StaffApplication = {
  id: string;
  status: "draft" | "submitted";
  submittedAt: string | null;
  reviewStatus: ReviewStatus;
  reviewNote: string | null;
  result: ApplicationResult;
  reviewedAt: string | null;
  reviewedBy: { id: string; name: string } | null;
  user: { email: string; name: string };
  info: ApplicationInfo | null;
  files: ApplicationFile[];
};

export type Account = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export type Page<T> = {
  total: number;
  page: number;
  pageSize: number;
  items: T[];
};

export type HelpStatus = "open" | "answered";

export type StaffHelpRequest = {
  id: string;
  status: HelpStatus;
  message: string;
  reply: string | null;
  repliedAt: string | null;
  createdAt: string;
  repliedBy: { id: string; name: string } | null;
  user: {
    name: string;
    email: string;
    application: {
      id: string;
      info: { nickname: string | null; phone: string | null } | null;
    } | null;
  };
};

export type GradingList = Page<{
  applicationId: string;
  graded: number; // จำนวนข้อที่มีคนให้คะแนนแล้ว
  gradedByMe: number;
}> & { questions: number };

export type GradingAnswer = {
  id: string;
  content: string;
  question: Pick<Question, "id" | "order" | "prompt" | "maxScore">;
  scores: {
    score: number;
    comment: string | null;
    updatedAt: string;
    grader: { id: string; name: string };
  }[];
};

// isLocked = มีคนส่งใบสมัครแล้ว แก้ได้เฉพาะข้อความคำถาม
export type QuestionList = { questions: Question[]; isLocked: boolean };

export type CampSettings = Period & {
  isAnnounced: boolean;
  withoutResult: number; // ใบที่ส่งแล้วแต่ยังไม่ตั้งผล
};

export type EmailQueue = {
  enabled: boolean;
  dailyLimit: number;
  sentLast24h: number;
  pending: number;
  failedCount: number;
  failed: {
    id: string;
    type: "application_received" | "help_replied";
    attempts: number;
    lastError: string | null;
    createdAt: string;
    user: { email: string };
  }[];
};

const messages = {
  400: "ข้อมูลไม่ถูกต้อง ตรวจแล้วลองใหม่",
  403: "บัญชีนี้ไม่มีสิทธิ์ทำรายการนี้",
  404: "ไม่พบใบสมัครนี้",
  409: "น้องยังไม่ได้ส่งใบสมัคร จึงยังตรวจไม่ได้",
};

const call = <T>(method: string, path: string, body?: object, extra?: object) =>
  request<T>(method, `/staff${path}`, body, { ...messages, ...extra });

const questionMessages = {
  403: "มีคนส่งใบสมัครแล้ว แก้ได้เฉพาะข้อความคำถามของฝ่ายตัวเอง",
  404: "ไม่พบคำถามนี้",
  409: "มีน้องตอบข้อนี้แล้ว ลบไม่ได้",
};

export const exportUrl = `${baseUrl}/api/staff/applications/export`;

export const staffApi = {
  stats: () => call<Stats>("GET", "/stats"),
  applications: (filters: ApplicationFilters) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value) query.set(key, String(value));
    }
    return call<ApplicationList>("GET", `/applications?${query}`);
  },
  application: (id: string) =>
    call<StaffApplication>("GET", `/applications/${encodeURIComponent(id)}`),
  review: (id: string, status: ReviewStatus, note: string) =>
    call<StaffApplication>(
      "PUT",
      `/applications/${encodeURIComponent(id)}/review`,
      { status, note },
    ),
  updateInfo: (id: string, changes: Partial<ApplicantInfoValues>) =>
    call<StaffApplication>(
      "PATCH",
      `/applications/${encodeURIComponent(id)}/info`,
      changes,
    ),
  setResult: (id: string, result: ApplicationResult) =>
    call<StaffApplication>(
      "PUT",
      `/applications/${encodeURIComponent(id)}/result`,
      { result },
    ),
  helpRequests: (status: HelpStatus, page: number) =>
    call<Page<StaffHelpRequest>>(
      "GET",
      `/help-requests?status=${status}&page=${page}`,
    ),
  replyHelp: (id: string, message: string) =>
    call<{ id: string }>("PUT", `/help-requests/${id}/reply`, { message }, {
      404: "ไม่พบคำถามนี้",
      409: "มีคนตอบคำถามนี้ไปแล้ว",
    }),
  gradingList: (section: QuestionSection, page: number) =>
    call<GradingList>("GET", `/grading/${section}?page=${page}`),
  gradingAnswers: (section: QuestionSection, applicationId: string) =>
    call<{ applicationId: string; answers: GradingAnswer[] }>(
      "GET",
      `/grading/${section}/${encodeURIComponent(applicationId)}`,
    ),
  score: (answerId: string, score: number, comment: string) =>
    call<{ answerId: string }>("PUT", `/answers/${answerId}/score`, {
      score,
      comment,
    }),
  questions: () => call<QuestionList>("GET", "/questions"),
  createQuestion: (
    section: QuestionSection,
    prompt: string,
    maxScore: number,
  ) =>
    call<QuestionList>(
      "POST",
      "/questions",
      { section, prompt, maxScore },
      questionMessages,
    ),
  updateQuestion: (id: string, prompt: string, maxScore: number) =>
    call<QuestionList>(
      "PUT",
      `/questions/${id}`,
      { prompt, maxScore },
      questionMessages,
    ),
  removeQuestion: (id: string) =>
    call<QuestionList>(
      "DELETE",
      `/questions/${id}`,
      undefined,
      questionMessages,
    ),
  settings: () => call<CampSettings>("GET", "/settings"),
  saveSettings: (dates: Pick<Period, "openAt" | "closeAt" | "announceAt">) =>
    call<CampSettings>("PUT", "/settings", dates, {
      400: "วันเวลาไม่ถูกต้อง ต้องเรียงเป็น เปิดรับ ปิดรับ ประกาศผล",
    }),
  emails: () => call<EmailQueue>("GET", "/emails"),
  retryEmail: (id: string) =>
    call<EmailQueue>("POST", `/emails/${id}/retry`, undefined, {
      404: "ไม่พบอีเมลนี้ในคิว",
      409: "อีเมลนี้ไม่ได้อยู่ในสถานะส่งไม่สำเร็จแล้ว",
    }),
  accounts: () => call<Account[]>("GET", "/accounts"),
  setRole: (email: string, role: UserRole) =>
    call<Account>(
      "PUT",
      "/accounts/role",
      { email, role },
      {
        400: "อีเมลไม่ถูกต้อง",
        404: "ไม่พบอีเมลนี้ ให้เจ้าตัวเข้าสู่ระบบก่อนหนึ่งครั้ง",
      },
    ),
};

export function formatTime(value: string | null) {
  if (!value) return "-";
  return new Date(value).toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
