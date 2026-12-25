"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type FormEvent } from "react";
import { LoadState } from "@/components/application/load-state";
import { PendingButton } from "@/components/motion/pending-button";
import { Reveal } from "@/components/motion/reveal";
import { StatusLine } from "@/components/motion/status-line";
import {
  errorMessage,
  type Question,
  type QuestionSection,
} from "@/lib/application-api";
import { enter, exit, resize } from "@/lib/motion";
import { sectionLabels, staffApi, type QuestionList } from "@/lib/staff-api";
import { useAuth } from "@/lib/use-auth";
import {
  checkQuestion,
  focusInvalid,
  QuestionFields,
  type QuestionErrors,
  type QuestionValues,
} from "./question-fields";
import { QuestionRow } from "./question-row";

const queryKey = ["staff", "questions"];

export function QuestionsView() {
  const { user } = useAuth();
  const client = useQueryClient();
  const { data, error, refetch } = useQuery({
    queryKey,
    queryFn: staffApi.questions,
  });

  // ทุกคำสั่งตอบรายการล่าสุดกลับมา แล้วโหลดซ้ำเผื่อสองคำสั่งตอบกลับสลับลำดับกัน
  // ถ้าพลาดก็โหลดซ้ำ เพราะอาจเพิ่งมีคนส่งใบสมัครหรือคนอื่นลบข้อนี้ไป
  async function run(change: () => Promise<QuestionList>) {
    try {
      const saved = await change();
      await client.cancelQueries({ queryKey });
      client.setQueryData(queryKey, saved);
    } finally {
      void client.invalidateQueries({ queryKey });
    }
  }

  if (!data) {
    return (
      <LoadState
        error={error ? errorMessage(error) : undefined}
        retry={() => void refetch()}
      />
    );
  }
  return (
    <div className="enter max-w-2xl">
      <Reveal show={data.isLocked}>
        <p className="mb-8 rounded-lg border p-4 text-sm">
          มีน้องส่งใบสมัครแล้ว จึงแก้ได้เฉพาะข้อความคำถาม เพิ่ม ลบ
          หรือเปลี่ยนคะแนนเต็มไม่ได้
        </p>
      </Reveal>
      <div className="space-y-12">
        {(Object.keys(sectionLabels) as QuestionSection[]).map((section) => (
          <Section
            key={section}
            section={section}
            questions={data.questions
              .filter((question) => question.section === section)
              .sort((a, b) => a.order - b.order)}
            isLocked={data.isLocked}
            // ชื่อฝ่ายตรงกับชื่อ role
            canEdit={user?.role === "admin" || user?.role === section}
            run={run}
          />
        ))}
      </div>
    </div>
  );
}

function Section({
  section,
  questions,
  isLocked,
  canEdit,
  run,
}: {
  section: QuestionSection;
  questions: Question[];
  isLocked: boolean;
  canEdit: boolean;
  run: (change: () => Promise<QuestionList>) => Promise<void>;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [removed, setRemoved] = useState("");
  return (
    <section aria-labelledby={`section-${section}`}>
      <h2
        ref={headingRef}
        id={`section-${section}`}
        tabIndex={-1}
        className="text-lg font-medium outline-none"
      >
        {sectionLabels[section]}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {questions.length} ข้อ{!canEdit && " ดูได้อย่างเดียว"}
      </p>
      <ul className="mt-4">
        <AnimatePresence
          initial={false}
          onExitComplete={() => {
            // ปุ่มลบหายไปพร้อมข้อนั้น
            if (document.activeElement === document.body) {
              headingRef.current?.focus({ preventScroll: true });
            }
          }}
        >
          {questions.map((question, index) => (
            <motion.li
              key={question.id}
              className="-mx-1 overflow-clip px-1"
              initial={{ height: 0, opacity: 0 }}
              animate={{
                height: "auto",
                opacity: 1,
                transition: { height: resize, opacity: enter },
              }}
              exit={{ height: 0, opacity: 0, transition: exit }}
            >
              <QuestionRow
                question={question}
                number={index + 1}
                isLocked={isLocked}
                canEdit={canEdit}
                onUpdate={(prompt, maxScore) =>
                  run(() =>
                    staffApi.updateQuestion(question.id, prompt, maxScore),
                  )
                }
                onRemove={async () => {
                  setRemoved("");
                  await run(() => staffApi.removeQuestion(question.id));
                  setRemoved("ลบคำถามแล้ว");
                }}
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {canEdit && (
        <>
          <StatusLine message={removed} />
          <AddForm
            section={section}
            isLocked={isLocked}
            onAdd={(prompt, maxScore) => {
              setRemoved("");
              return run(() =>
                staffApi.createQuestion(section, prompt, maxScore),
              );
            }}
          />
        </>
      )}
    </section>
  );
}

const empty: QuestionValues = { prompt: "", maxScore: "" };

function AddForm({
  section,
  isLocked,
  onAdd,
}: {
  section: QuestionSection;
  isLocked: boolean;
  onAdd: (prompt: string, maxScore: number) => Promise<void>;
}) {
  const id = `add-${section}`;
  const isBusy = useRef(false);
  const [isAdding, setIsAdding] = useState(false);
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<QuestionErrors>({});
  const [status, setStatus] = useState({ message: "", isError: false });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isBusy.current || isLocked) return;
    const invalid = checkQuestion(values);
    setErrors(invalid);
    if (Object.keys(invalid).length > 0) {
      focusInvalid(id, invalid);
      return;
    }
    isBusy.current = true;
    setIsAdding(true);
    setStatus((current) => ({ ...current, message: "" }));
    try {
      await onAdd(values.prompt.trim(), Number(values.maxScore));
      setValues(empty);
      setStatus({ message: "เพิ่มคำถามแล้ว", isError: false });
    } catch (error) {
      setStatus({ message: errorMessage(error), isError: true });
    } finally {
      isBusy.current = false;
      setIsAdding(false);
    }
  }

  return (
    <form
      noValidate
      aria-labelledby={`${id}-title`}
      onSubmit={handleSubmit}
      className="mt-2 space-y-4 rounded-lg border p-4"
    >
      <h3 id={`${id}-title`} className="font-medium">
        เพิ่มคำถาม
      </h3>
      <QuestionFields
        id={id}
        values={values}
        errors={errors}
        // ระหว่างเพิ่มห้ามพิมพ์ต่อ เพราะเพิ่มเสร็จแล้วช่องจะถูกล้าง
        readOnly={isAdding}
        disabled={isLocked}
        isScoreLocked={isLocked}
        onChange={(changes) => {
          setValues((current) => ({ ...current, ...changes }));
          setErrors({});
          setStatus((current) => ({ ...current, message: "" }));
        }}
      />
      <PendingButton
        type="submit"
        isPending={isAdding}
        pendingText="กำลังเพิ่ม"
        disabled={isLocked}
      >
        เพิ่มคำถาม
      </PendingButton>
      <StatusLine {...status} />
    </form>
  );
}
