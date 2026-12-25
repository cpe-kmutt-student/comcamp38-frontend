import type { Metadata } from "next";
import { DraftPage } from "@/components/application/draft-page";
import { FilesForm } from "@/components/application/files-form";

export const metadata: Metadata = { title: "เอกสาร" };

export default function FilesPage() {
  return (
    <DraftPage
      title="เอกสาร"
      // TODO: เอาคำเตือนออกตอนเปิดรับสมัครจริง
      description="ต้องมีครบ 4 รายการ เลือกไฟล์แล้วระบบบันทึกทันที ช่วงทดสอบอย่าใช้เอกสารจริง"
      isConnected
    >
      <FilesForm />
    </DraftPage>
  );
}
