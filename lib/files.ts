import { baseUrl, type ApplicationFile } from "./application-api";

export type FileType =
  | "photo"
  | "national_id"
  | "parent_permission"
  | "transcript";

// รายการร่าง รอรายการจริงจากฝ่ายทะเบียน
export const fileSlots: { type: FileType; label: string; allowPdf: boolean }[] =
  [
    { type: "photo", label: "รูปถ่ายหน้าตรง", allowPdf: false },
    { type: "national_id", label: "สำเนาบัตรประชาชน", allowPdf: true },
    {
      type: "parent_permission",
      label: "หนังสืออนุญาตผู้ปกครอง",
      allowPdf: true,
    },
    { type: "transcript", label: "ใบแสดงผลการเรียน", allowPdf: true },
  ];

const MB = 1024 * 1024;

export function formatSize(bytes: number) {
  return bytes < MB
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / MB).toFixed(1)} MB`;
}

export const isImage = (file: ApplicationFile) =>
  file.mimeType.startsWith("image/");

// ไม่ใส่ applicationId = ไฟล์ของคนที่ login อยู่ ส่วน v ทำให้เห็นรูปใหม่ทันทีหลังเปลี่ยนไฟล์
export function fileUrl(file: ApplicationFile, applicationId?: string) {
  const owner = applicationId
    ? `staff/applications/${encodeURIComponent(applicationId)}`
    : "application";
  return `${baseUrl}/api/${owner}/files/${file.type}?v=${encodeURIComponent(file.updatedAt)}`;
}
