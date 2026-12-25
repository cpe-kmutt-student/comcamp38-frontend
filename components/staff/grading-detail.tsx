"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { FormField } from "@/components/application/form-field";
import { LoadState } from "@/components/application/load-state";
import { SaveBar, useSave } from "@/components/application/save-bar";
import { Swap } from "@/components/motion/swap";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/application-api";
import {
  formatTime,
  sectionLabels,
  staffApi,
  type GradingAnswer,
} from "@/lib/staff-api";
import { useAuth } from "@/lib/use-auth";
import { gradingHref, shortId, useGradingParams } from "./grading-list";

export function GradingDetail() {
  const { id, section, page } = useGradingParams();
  const { data, error, refetch } = useQuery({
    queryKey: ["staff", "grading", "detail", section, id],
    queryFn: () => staffApi.gradingAnswers(section, id!),
    enabled: !!id,
    // ช่องคะแนนอ่านค่าแค่ตอนเปิด จึงต้องเริ่มจากข้อมูลล่าสุดเสมอ
    gcTime: 0,
  });

  return (
    <div className="space-y-8">
      <Link
        href={gradingHref(section, page)}
        className="link-slide inline-block text-sm underline underline-offset-4"
      >
        กลับไปรายการ
      </Link>
      {!id ? (
        <p role="alert">ไม่พบใบสมัครนี้</p>
      ) : data ? (
        <div key={`${section}-${id}`} className="enter max-w-2xl space-y-8">
          <div>
            <h2 className="text-lg font-medium">ใบ {shortId(id)}</h2>
            <p className="text-sm text-muted-foreground">
              {sectionLabels[section]} บันทึกทีละข้อ
            </p>
          </div>
          {data.answers.length === 0 && <p>ใบนี้ไม่มีคำตอบในส่วนนี้</p>}
          {data.answers.map((answer, index) => (
            <AnswerCard key={answer.id} answer={answer} number={index + 1} />
          ))}
        </div>
      ) : (
        <LoadState
          error={error ? errorMessage(error) : undefined}
          retry={() => void refetch()}
        />
      )}
    </div>
  );
}

function AnswerCard({
  answer,
  number,
}: {
  answer: GradingAnswer;
  number: number;
}) {
  const { user } = useAuth();
  const { question, scores } = answer;
  const mine = scores.find(({ grader }) => grader.id === user?.id);
  const others = scores.filter(({ grader }) => grader.id !== user?.id);
  const headingId = `question-${answer.id}`;

  return (
    <section
      aria-labelledby={headingId}
      className="space-y-4 rounded-lg border p-4"
    >
      <h3
        id={headingId}
        className="font-medium wrap-anywhere whitespace-pre-wrap"
      >
        ข้อ {number}. {question.prompt}
      </h3>
      <p className="rounded-lg bg-muted p-3 wrap-anywhere whitespace-pre-wrap">
        {answer.content.trim() ? answer.content : "ไม่ได้ตอบ"}
      </p>
      <ScoreForm answer={answer} mine={mine} />
      {/* ซ่อนไว้จนกว่าจะให้คะแนนเอง จะได้ไม่เอนตามคนอื่น */}
      <Swap id={others.length === 0 ? "none" : mine ? "shown" : "hidden"}>
        {others.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            ยังไม่มีคนอื่นให้คะแนนข้อนี้
          </p>
        ) : !mine ? (
          <p className="text-sm text-muted-foreground">
            มีคนอื่นให้คะแนนแล้ว {others.length} คน จะเห็นหลังบันทึกคะแนนของคุณ
          </p>
        ) : (
          <div className="space-y-2 text-sm">
            <h4 className="font-medium">คะแนนจากคนอื่น</h4>
            <ul className="divide-y border-t">
              {others.map(({ grader, score, comment, updatedAt }) => (
                <li key={grader.id} className="space-y-1 py-2">
                  <p className="wrap-anywhere">
                    {grader.name} ให้ {score}/{question.maxScore}{" "}
                    <span className="text-muted-foreground">
                      {formatTime(updatedAt)}
                    </span>
                  </p>
                  {comment && (
                    <p className="wrap-anywhere whitespace-pre-wrap text-muted-foreground">
                      {comment}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Swap>
    </section>
  );
}

function scoreError(value: string, maxScore: number) {
  const score = value.trim();
  if (!score) return "ใส่คะแนนก่อน";
  if (!/^\d+(\.\d{1,2})?$/.test(score)) {
    return "ใส่เป็นตัวเลข ทศนิยมไม่เกิน 2 ตำแหน่ง";
  }
  if (Number(score) > maxScore) return `คะแนนเต็มข้อนี้คือ ${maxScore}`;
}

function ScoreForm({
  answer,
  mine,
}: {
  answer: GradingAnswer;
  mine?: GradingAnswer["scores"][number];
}) {
  const client = useQueryClient();
  const { maxScore } = answer.question;
  const [values, setValues] = useState({
    score: mine ? String(mine.score) : "",
    comment: mine?.comment ?? "",
  });
  const latest = useRef(values);
  const [error, setError] = useState<string>();
  const { isSaving, status, save, clearStatus, showInvalid } = useSave();
  const scoreId = `score-${answer.id}`;
  const commentId = `comment-${answer.id}`;

  function change(changes: Partial<typeof values>) {
    latest.current = { ...latest.current, ...changes };
    setValues(latest.current);
    if ("score" in changes) setError(undefined);
    clearStatus();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return;
    const sent = latest.current;
    const invalid = scoreError(sent.score, maxScore);
    setError(invalid);
    if (invalid) {
      showInvalid();
      document.getElementById(scoreId)?.focus();
      return;
    }
    void save(async () => {
      await staffApi.score(answer.id, Number(sent.score), sent.comment);
      void client.invalidateQueries({ queryKey: ["staff", "grading"] });
      return latest.current === sent;
    });
  }

  return (
    <form
      noValidate
      aria-labelledby={`question-${answer.id}`}
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <FormField
        id={scoreId}
        label={`คะแนนของคุณ (เต็ม ${maxScore})`}
        error={error}
      >
        <Input
          id={scoreId}
          inputMode="decimal"
          autoComplete="off"
          className="w-32"
          value={values.score}
          aria-invalid={!!error}
          aria-describedby={error ? `${scoreId}-error` : undefined}
          onChange={(event) => change({ score: event.target.value })}
        />
      </FormField>
      <FormField id={commentId} label="ความเห็น (ไม่บังคับ) คนตรวจคนอื่นเห็น">
        <Textarea
          id={commentId}
          className="field-sizing-fixed h-24"
          maxLength={2000}
          value={values.comment}
          onChange={(event) => change({ comment: event.target.value })}
        />
      </FormField>
      <SaveBar isSaving={isSaving} status={status} />
    </form>
  );
}
