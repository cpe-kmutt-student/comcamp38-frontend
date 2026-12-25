"use client";

import { useRef, useState, type FormEvent } from "react";
import { useSave } from "@/components/application/save-bar";
import { PendingButton } from "@/components/motion/pending-button";
import { StatusLine } from "@/components/motion/status-line";
import { Swap } from "@/components/motion/swap";
import { Button } from "@/components/ui/button";
import type { Question } from "@/lib/application-api";
import {
  checkQuestion,
  focusInvalid,
  QuestionFields,
  type QuestionErrors,
  type QuestionValues,
} from "./question-fields";

type Mode = "view" | "edit" | "remove";

export function QuestionRow({
  question,
  number,
  isLocked,
  canEdit,
  onUpdate,
  onRemove,
}: {
  question: Question;
  number: number;
  isLocked: boolean;
  canEdit: boolean;
  onUpdate: (prompt: string, maxScore: number) => Promise<void>;
  onRemove: () => Promise<void>;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("view");
  const { isSaving, status, save, clearStatus } = useSave();

  function open(next: Mode) {
    clearStatus();
    setMode(next);
  }

  return (
    <div ref={rowRef} className="space-y-2 border-t py-4">
      <Swap
        id={mode}
        onEntered={() => {
          // ปุ่มที่เพิ่งกดหายไปแล้ว ย้าย focus ให้ เว้นแต่ไปพิมพ์ที่อื่นอยู่
          if (document.activeElement === document.body) {
            rowRef.current
              ?.querySelector<HTMLElement>("[data-focus]")
              ?.focus({ preventScroll: true });
          }
        }}
      >
        {mode === "edit" ? (
          <EditForm
            question={question}
            number={number}
            isLocked={isLocked}
            isSaving={isSaving}
            save={save}
            clearStatus={clearStatus}
            onUpdate={onUpdate}
            onClose={() => setMode("view")}
            onCancel={() => open("view")}
          />
        ) : (
          <div className="space-y-2">
            <p className="wrap-anywhere whitespace-pre-wrap">
              {number}. {question.prompt}
            </p>
            <p className="text-sm text-muted-foreground">
              เต็ม {question.maxScore} คะแนน
            </p>
            {canEdit && mode === "view" && (
              <div className="flex gap-2">
                <Button
                  data-focus
                  variant="outline"
                  aria-label={`แก้ข้อ ${number}`}
                  onClick={() => open("edit")}
                >
                  แก้
                </Button>
                <Button
                  variant="outline"
                  disabled={isLocked}
                  aria-label={`ลบข้อ ${number}`}
                  onClick={() => open("remove")}
                >
                  ลบ
                </Button>
              </div>
            )}
            {mode === "remove" && (
              <div className="flex flex-wrap items-center gap-2">
                <p className="w-full text-sm">ลบแล้วเอากลับมาไม่ได้</p>
                <PendingButton
                  variant="destructive"
                  isPending={isSaving}
                  pendingText="กำลังลบ"
                  disabled={isLocked}
                  aria-label={`ยืนยันลบข้อ ${number}`}
                  onClick={() =>
                    void save(async () => {
                      await onRemove();
                      return true;
                    })
                  }
                >
                  ยืนยันลบ
                </PendingButton>
                <Button
                  data-focus
                  variant="outline"
                  disabled={isSaving}
                  onClick={() => open("view")}
                >
                  ยกเลิก
                </Button>
              </div>
            )}
          </div>
        )}
      </Swap>
      {canEdit && (
        <StatusLine
          isError={status.isError}
          // ลบสำเร็จมีข้อความของทั้งส่วนบอกแล้ว ไม่ต้องขึ้น "บันทึกแล้ว"
          message={mode !== "remove" || status.isError ? status.message : ""}
        />
      )}
    </div>
  );
}

function EditForm({
  question,
  number,
  isLocked,
  isSaving,
  save,
  clearStatus,
  onUpdate,
  onClose,
  onCancel,
}: {
  question: Question;
  number: number;
  isLocked: boolean;
  onUpdate: (prompt: string, maxScore: number) => Promise<void>;
  onClose: () => void;
  onCancel: () => void;
} & Pick<ReturnType<typeof useSave>, "isSaving" | "save" | "clearStatus">) {
  const id = `edit-${question.id}`;
  const [values, setValues] = useState<QuestionValues>({
    prompt: question.prompt,
    maxScore: String(question.maxScore),
  });
  const latest = useRef(values);
  const [errors, setErrors] = useState<QuestionErrors>({});

  // ถูกล็อกระหว่างแก้ ให้กลับไปใช้คะแนนเต็มเดิม
  const lockScore = (current: QuestionValues) =>
    isLocked ? { ...current, maxScore: String(question.maxScore) } : current;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return;
    const typed = latest.current;
    const sent = lockScore(typed);
    const invalid = checkQuestion(sent);
    setErrors(invalid);
    if (Object.keys(invalid).length > 0) {
      focusInvalid(id, invalid);
      return;
    }
    void save(async () => {
      await onUpdate(sent.prompt.trim(), Number(sent.maxScore));
      const isUpToDate = latest.current === typed;
      if (isUpToDate) onClose(); // พิมพ์ต่อระหว่างบันทึก ให้เปิดฟอร์มค้างไว้
      return isUpToDate;
    });
  }

  return (
    <form
      noValidate
      aria-label={`แก้ข้อ ${number}`}
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <QuestionFields
        id={id}
        values={lockScore(values)}
        errors={errors}
        isScoreLocked={isLocked}
        onChange={(changes) => {
          latest.current = { ...latest.current, ...changes };
          setValues(latest.current);
          setErrors({});
          clearStatus();
        }}
      />
      <div className="flex gap-2">
        <PendingButton
          type="submit"
          isPending={isSaving}
          pendingText="กำลังบันทึก"
        >
          บันทึก
        </PendingButton>
        <Button variant="outline" disabled={isSaving} onClick={onCancel}>
          ยกเลิก
        </Button>
      </div>
    </form>
  );
}
