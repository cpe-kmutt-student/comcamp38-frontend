import type { Metadata } from "next";
import { PageMain } from "@/components/motion/page-main";

export const metadata: Metadata = { title: "นโยบายความเป็นส่วนตัว" };

// TODO: ใส่เนื้อหาจริงก่อนยื่น verify Google OAuth
export default function PrivacyPage() {
  return (
    <PageMain className="max-w-2xl space-y-4 py-12">
      <h1 className="text-2xl font-semibold">นโยบายความเป็นส่วนตัว</h1>
      <p className="text-muted-foreground">อยู่ระหว่างจัดทำ</p>
    </PageMain>
  );
}
