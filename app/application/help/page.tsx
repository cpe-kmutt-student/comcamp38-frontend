import type { Metadata } from "next";
import { DraftPage } from "@/components/application/draft-page";
import { HelpView } from "@/components/application/help-view";

export const metadata: Metadata = { title: "ถามพี่ทีมงาน" };

export default function HelpPage() {
  return (
    <DraftPage
      title="ถามพี่ทีมงาน"
      description="สงสัยหรือติดปัญหาเรื่องการสมัคร ถามไว้ที่นี่ได้เลย"
      isConnected
    >
      <HelpView />
    </DraftPage>
  );
}
