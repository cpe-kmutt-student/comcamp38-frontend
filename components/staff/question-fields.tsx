import { FormField } from "@/components/application/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export type QuestionValues = { prompt: string; maxScore: string };
export type QuestionErrors = Partial<QuestionValues>;

export function checkQuestion({ prompt, maxScore }: QuestionValues) {
  const errors: QuestionErrors = {};
  if (!prompt.trim()) errors.prompt = "พิมพ์คำถามก่อน";
  const score = Number(maxScore);
  if (!/^\d+$/.test(maxScore.trim()) || score < 1 || score > 1000) {
    errors.maxScore = "ใส่เลขจำนวนเต็ม 1 ถึง 1000";
  }
  return errors;
}

export function focusInvalid(id: string, errors: QuestionErrors) {
  document
    .getElementById(errors.prompt ? `${id}-prompt` : `${id}-maxScore`)
    ?.focus();
}

// ใช้ร่วมกันทั้งตอนเพิ่มและตอนแก้
export function QuestionFields({
  id,
  values,
  errors,
  onChange,
  readOnly,
  disabled,
  isScoreLocked,
}: {
  id: string;
  values: QuestionValues;
  errors: QuestionErrors;
  onChange: (changes: Partial<QuestionValues>) => void;
  readOnly?: boolean;
  disabled?: boolean;
  isScoreLocked: boolean;
}) {
  const promptId = `${id}-prompt`;
  const scoreId = `${id}-maxScore`;
  return (
    <>
      <FormField id={promptId} label="คำถาม" error={errors.prompt}>
        <Textarea
          id={promptId}
          data-focus
          className="field-sizing-fixed h-28"
          maxLength={2000}
          value={values.prompt}
          readOnly={readOnly}
          disabled={disabled}
          aria-invalid={!!errors.prompt}
          aria-describedby={errors.prompt ? `${promptId}-error` : undefined}
          onChange={(event) => onChange({ prompt: event.target.value })}
        />
      </FormField>
      <FormField id={scoreId} label="คะแนนเต็ม" error={errors.maxScore}>
        <Input
          id={scoreId}
          inputMode="numeric"
          autoComplete="off"
          className="w-32"
          value={values.maxScore}
          readOnly={readOnly}
          disabled={disabled || isScoreLocked}
          aria-invalid={!!errors.maxScore}
          aria-describedby={errors.maxScore ? `${scoreId}-error` : undefined}
          onChange={(event) => onChange({ maxScore: event.target.value })}
        />
      </FormField>
    </>
  );
}
