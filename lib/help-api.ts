import { ApiError, request } from "./application-api";

export type HelpRequest = {
  id: string;
  status: "open" | "answered";
  message: string;
  reply: string | null;
  repliedAt: string | null;
  createdAt: string;
};

export const MAX_HELP_LENGTH = 1000; // ตรงกับ backend

// ทั้งสองคำสั่งคืนคำถามทั้งหมดของตัวเอง ใหม่สุดอยู่บน
type HelpApi = {
  list: () => Promise<HelpRequest[]>;
  send: (message: string) => Promise<HelpRequest[]>;
};

const tooManyOpen =
  "น้องมีคำถามที่รอคำตอบอยู่ 3 เรื่องแล้ว รอพี่ตอบก่อน แล้วค่อยถามเพิ่มนะ";

const realApi: HelpApi = {
  list: () => request("GET", "/help-requests"),
  send: (message) =>
    request(
      "POST",
      "/help-requests",
      { message },
      {
        400: `คำถามต้องมี 1 ถึง ${MAX_HELP_LENGTH} ตัวอักษร`,
        409: tooManyOpen,
      },
    ),
};

// อยู่ในหน่วยความจำ รีเฟรชแล้วหาย
let mockRequests: HelpRequest[] = [
  {
    id: "mock-0",
    status: "answered",
    message: "คำถามตัวอย่าง",
    reply: "คำตอบตัวอย่างจากพี่ทีมงาน",
    repliedAt: "2026-12-02T03:00:00.000Z",
    createdAt: "2026-12-01T03:00:00.000Z",
  },
];

const mockApi: HelpApi = {
  list: async () => mockRequests,
  send: async (message) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    if (mockRequests.filter(({ status }) => status === "open").length >= 3) {
      throw new ApiError(tooManyOpen);
    }
    mockRequests = [
      {
        id: `mock-${mockRequests.length}`,
        status: "open",
        message,
        reply: null,
        repliedAt: null,
        createdAt: new Date().toISOString(),
      },
      ...mockRequests,
    ];
    return mockRequests;
  },
};

export const helpApi =
  process.env.NEXT_PUBLIC_USE_MOCK === "true" ? mockApi : realApi;
