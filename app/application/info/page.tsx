import type { Metadata } from "next";
import { DraftPage } from "@/components/application/draft-page";
import { InfoForm } from "@/components/application/info-form";

export const metadata: Metadata = { title: "ข้อมูลส่วนตัว" };

export default function InfoPage() {
  return (
    <DraftPage
      title="ข้อมูลส่วนตัว"
      isConnected
      description="กรอกไม่ครบก็บันทึกไว้ก่อนได้ ก่อนส่งใบสมัครต้องกรอกทุกช่อง ยกเว้นช่องที่เขียนว่าถ้ามี"
    >
      <InfoForm />
    </DraftPage>
  );
}
