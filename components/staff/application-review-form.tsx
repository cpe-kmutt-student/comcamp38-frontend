"use client";

import { useRef, useState, type FormEvent } from "react";
import { FormField } from "@/components/application/form-field";
import { SaveBar, useSave } from "@/components/application/save-bar";
import { Reveal } from "@/components/motion/reveal";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import {
  formatTime,
  reviewLabels,
  staffApi,
  type ReviewStatus,
  type StaffApplication,
} from "@/lib/staff-api";
import { useUpdateApplication } from "./application-cache";

export function ReviewForm({ application }: { application: StaffApplication }) {
  const { id, reviewedAt, reviewedBy } = application;
  const updateApplication = useUpdateApplication(id);
  const [review, setReview] = useState<ReviewStatus>(application.reviewStatus);
  const [note, setNote] = useState(application.reviewNote ?? "");
  const { isSaving, status, save, clearStatus } = useSave();
  const latest = useRef({ review, note });

  function change(changes: Partial<{ review: ReviewStatus; note: string }>) {
    latest.current = { ...latest.current, ...changes };
    setReview(latest.current.review);
    setNote(latest.current.note);
    clearStatus();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void save(async () => {
      const sent = latest.current;
      const saved = await staffApi.review(id, sent.review, sent.note);
      await updateApplication({
        reviewStatus: saved.reviewStatus,
        reviewNote: saved.reviewNote,
        reviewedAt: saved.reviewedAt,
        reviewedBy: saved.reviewedBy,
      });
      return latest.current === sent;
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border p-4">
      <h2 className="text-lg font-medium">ผลตรวจข้อมูล</h2>
      <FormField id="reviewStatus" label="สถานะ">
        <NativeSelect
          id="reviewStatus"
          className="w-full"
          value={review}
          onChange={(event) =>
            change({ review: event.target.value as ReviewStatus })
          }
        >
          {Object.entries(reviewLabels).map(([value, label]) => (
            <NativeSelectOption key={value} value={value}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </FormField>
      <FormField id="reviewNote" label="โน้ตในทีม น้องไม่เห็น">
        <Textarea
          id="reviewNote"
          maxLength={2000}
          value={note}
          onChange={(event) => change({ note: event.target.value })}
        />
      </FormField>
      <div>
        <SaveBar isSaving={isSaving} status={status} />
        <Reveal show={!!reviewedAt}>
          <p className="pt-4 text-sm text-muted-foreground">
            ตรวจล่าสุดโดย {reviewedBy?.name ?? "บัญชีที่ถูกลบ"}{" "}
            {formatTime(reviewedAt)}
          </p>
        </Reveal>
      </div>
    </form>
  );
}
