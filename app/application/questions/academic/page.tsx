import { DraftPage } from "@/components/application/draft-page";
import { QuestionForm } from "@/components/application/question-form";

export default function AcademicQuestionsPage() {
  return (
    <DraftPage title="คำถามวิชาการ" isConnected>
      <QuestionForm section="academic" />
    </DraftPage>
  );
}
