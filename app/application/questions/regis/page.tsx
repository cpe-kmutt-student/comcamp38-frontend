import { DraftPage } from "@/components/application/draft-page";
import { QuestionForm } from "@/components/application/question-form";

export default function RegisQuestionsPage() {
  return (
    <DraftPage title="คำถามลงทะเบียน" isConnected>
      <QuestionForm section="regis" />
    </DraftPage>
  );
}
