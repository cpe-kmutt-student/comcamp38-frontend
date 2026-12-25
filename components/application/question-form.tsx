"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useRef, useState } from "react";
import { useForm, useWatch, type Control } from "react-hook-form";
import { z } from "zod";
import { FormField } from "@/components/application/form-field";
import { FormFrame } from "@/components/application/form-frame";
import { SaveBar, useSave } from "@/components/application/save-bar";
import { LoadState } from "@/components/application/load-state";
import { UnsavedOffer } from "@/components/application/unsaved-offer";
import { AutoHeight } from "@/components/motion/auto-height";
import { Textarea } from "@/components/ui/textarea";
import {
  applicationApi,
  type Application,
  type Question,
  type QuestionSection,
} from "@/lib/application-api";
import { useApplicationData } from "@/lib/application-data";
import { getLock } from "@/lib/period";
import { useUnsaved } from "@/lib/unsaved";
import { cn } from "@/lib/utils";

const MAX_LENGTH = 2000;

// ผูกคำตอบกับลำดับคำถาม ไม่ใช้ id เป็นชื่อช่อง เพราะ react-hook-form อ่าน "a.b" หรือ "a[0]" เป็น path
const schema = z.object({
  answers: z.array(
    z.string().max(MAX_LENGTH, `ตอบได้ไม่เกิน ${MAX_LENGTH} ตัวอักษร`),
  ),
});

type Values = z.infer<typeof schema>;

export function QuestionForm({ section }: { section: QuestionSection }) {
  const { data, error, retry, enterClass } = useApplicationData();
  const lock = data ? getLock(data.application) : null;
  return (
    <div>
      {data ? (
        <FormFrame lock={lock} enterClass={enterClass}>
          {/* ยังไม่เปิดรับ ไม่ให้เห็นคำถามก่อน */}
          {lock !== "before" && (
            <QuestionFields
              section={section}
              application={data.application}
              isLocked={!!lock}
              questions={data.questions
                .filter((question) => question.section === section)
                .sort((a, b) => a.order - b.order)}
            />
          )}
        </FormFrame>
      ) : (
        <LoadState error={error} retry={retry} />
      )}
    </div>
  );
}

function QuestionFields({
  section,
  application,
  isLocked,
  questions,
}: {
  section: QuestionSection;
  application: Application;
  isLocked: boolean;
  questions: Question[];
}) {
  const formId = useId();
  const { setApplication, retry } = useApplicationData();
  const serverAnswers = questions.map(
    ({ id }) =>
      application.answers.find((answer) => answer.questionId === id)?.content ??
      "",
  );
  const [defaultAnswers] = useState(serverAnswers);
  const saved = useRef(defaultAnswers);
  const { isSaving, status, save, clearStatus, showInvalid } = useSave();
  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { answers: defaultAnswers },
  });

  const byQuestion = (answers: string[]) =>
    Object.fromEntries(questions.map(({ id }, index) => [id, answers[index]]));

  const unsaved = useUnsaved(section, byQuestion(serverAnswers), isLocked);

  function keepEdits() {
    const changes = getChanges(getValues("answers"));
    unsaved.keep(
      Object.fromEntries(
        changes.map(({ questionId, content }) => [questionId, content]),
      ),
      byQuestion(saved.current),
    );
  }

  // เริ่มจากค่าล่าสุดในระบบ แล้วใส่เฉพาะข้อที่ค้างทับลงไป
  function restore() {
    const values = unsaved.restore();
    saved.current = serverAnswers;
    questions.forEach(({ id }, index) =>
      setValue(`answers.${index}`, values[id] ?? serverAnswers[index]),
    );
  }

  function getChanges(answers: string[]) {
    return questions
      .map(({ id }, index) => ({ questionId: id, content: answers[index] }))
      .filter(({ content }, index) => content !== saved.current[index]);
  }

  async function saveChanges({ answers }: Values) {
    const changes = getChanges(answers);
    if (changes.length > 0) {
      const next = await applicationApi.saveAnswers(changes).catch((error) => {
        retry(); // อาจเพิ่งปิดรับหรือส่งจากแท็บอื่นไปแล้ว
        throw error;
      });
      await setApplication(next);
      saved.current = [...answers];
    }
    keepEdits();
    return getChanges(getValues("answers")).length === 0;
  }

  if (questions.length === 0) {
    return <p>ยังไม่มีคำถามในส่วนนี้</p>;
  }

  return (
    <>
      <UnsavedOffer
        offer={unsaved.offer}
        isRestored={unsaved.isRestored}
        fields={`คำตอบข้อ ${questions
          .flatMap(({ id }, index) =>
            unsaved.offer?.keys.includes(id) ? [index + 1] : [],
          )
          .join(", ")}`}
        onRestore={restore}
        onDiscard={unsaved.discard}
      />
      <form
        noValidate
        className="space-y-6"
        onChange={() => {
          clearStatus();
          keepEdits();
        }}
        onSubmit={(event) =>
          handleSubmit(
            (values) => save(() => saveChanges(values)),
            showInvalid,
          )(event)
        }
      >
        {/* ให้เลือกก่อนว่าจะกู้คืนไหม ที่พิมพ์ใหม่จะได้ไม่ทับของที่ค้างอยู่ */}
        <fieldset
          disabled={isLocked || !!unsaved.offer}
          className="min-w-0 space-y-6"
        >
          {questions.map(({ id, prompt, maxScore }, index) => {
            const fieldId = `${formId}-${index}`;
            const error = errors.answers?.[index]?.message;
            return (
              <div key={id} className="space-y-1">
                <AutoHeight>
                  <FormField
                    id={fieldId}
                    label={`${prompt} (${maxScore} คะแนน)`}
                    error={error}
                  >
                    <Textarea
                      id={fieldId}
                      // ตอนพิมพ์ให้สูงคงที่ ของข้างล่างจะได้ไม่ขยับทุกครั้งที่ขึ้นบรรทัดใหม่
                      className={cn(
                        "disabled:opacity-100",
                        isLocked ? "min-h-32" : "field-sizing-fixed h-48",
                      )}
                      aria-invalid={!!error}
                      aria-describedby={
                        error
                          ? `${fieldId}-error ${fieldId}-count`
                          : `${fieldId}-count`
                      }
                      {...register(`answers.${index}`)}
                    />
                  </FormField>
                </AutoHeight>
                <AnswerCount
                  id={`${fieldId}-count`}
                  control={control}
                  index={index}
                />
              </div>
            );
          })}
        </fieldset>
        {!isLocked && (
          <SaveBar
            isSaving={isSaving}
            status={status}
            isDisabled={!!unsaved.offer}
          />
        )}
      </form>
    </>
  );
}

// แยกออกมาเพื่อไม่ให้ทั้งฟอร์ม render ใหม่ทุกตัวอักษร
function AnswerCount({
  id,
  control,
  index,
}: {
  id: string;
  control: Control<Values>;
  index: number;
}) {
  const { length } = useWatch({ control, name: `answers.${index}` });
  return (
    <p
      id={id}
      className={cn(
        "text-right text-sm text-muted-foreground tabular-nums transition-colors duration-200 ease-move",
        length >= MAX_LENGTH * 0.9 && "text-foreground",
        length > MAX_LENGTH && "text-destructive",
      )}
    >
      {length}/{MAX_LENGTH} ตัวอักษร
    </p>
  );
}
