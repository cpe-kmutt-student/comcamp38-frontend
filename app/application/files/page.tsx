import type { Metadata } from "next";
import { DraftPage } from "@/components/application/draft-page";
import { FilesForm } from "@/components/application/files-form";

export const metadata: Metadata = { title: "เอกสาร" };

export default function FilesPage() {
  return (
    <DraftPage
      title="เอกสาร"
      description="เลือกเอกสารให้ครบ 4 รายการ ไฟล์ละไม่เกิน 5 MB (ตัวเลขร่าง)"
    >
      <FilesForm />
    </DraftPage>
  );
}
