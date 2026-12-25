import {
  request,
  type ApplicationFile,
  type ApplicationInfo,
} from "./application-api";
import type { UserRole } from "./use-auth";

// ข้อตกลงกับ backend อยู่ใน docs/staff-api.md ของ repo backend
export type ReviewStatus = "pending" | "approved" | "needs_fix";
export type StaffRole = Exclude<UserRole, "user">;

export const reviewLabels: Record<ReviewStatus, string> = {
  pending: "รอตรวจ",
  approved: "ข้อมูลถูกต้อง",
  needs_fix: "ต้องแก้",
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
  page: number;
};

export type ApplicationRow = {
  id: string;
  status: "draft" | "submitted";
  submittedAt: string | null;
  reviewStatus: ReviewStatus;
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

const messages = {
  400: "ข้อมูลไม่ถูกต้อง ตรวจแล้วลองใหม่",
  403: "บัญชีนี้ไม่มีสิทธิ์ทำรายการนี้",
  404: "ไม่พบใบสมัครนี้",
  409: "น้องยังไม่ได้ส่งใบสมัคร จึงยังตรวจไม่ได้",
};

const call = <T>(method: string, path: string, body?: object, extra?: object) =>
  request<T>(method, `/staff${path}`, body, { ...messages, ...extra });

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
