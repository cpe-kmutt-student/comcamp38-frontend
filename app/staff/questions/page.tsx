import type { Metadata } from "next";
import { QuestionsView } from "@/components/staff/questions-view";
import { StaffPage } from "@/components/staff/staff-page";

export const metadata: Metadata = { title: "คำถามใบสมัคร" };

export default function StaffQuestionsPage() {
  return (
    <StaffPage title="คำถามใบสมัคร" roles={["regis", "academic"]}>
      <QuestionsView />
    </StaffPage>
  );
}
