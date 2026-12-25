"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { FormField } from "@/components/application/form-field";
import { LoadState } from "@/components/application/load-state";
import { SaveBar, useSave } from "@/components/application/save-bar";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { StoredFile } from "@/components/application/stored-file";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage, type ApplicationInfo } from "@/lib/application-api";
import { fileSlots } from "@/lib/files";
import {
  formatTime,
  reviewLabels,
  staffApi,
  type ReviewStatus,
  type StaffApplication,
} from "@/lib/staff-api";
import { infoLabels, type ApplicantInfoValues } from "@/schemas/applicant-info";

const groups: { title: string; keys: (keyof ApplicantInfoValues)[] }[] = [
  {
    title: "ผู้สมัคร",
    keys: [
      "prefixTh",
      "nickname",
      "firstNameTh",
      "lastNameTh",
      "firstNameEn",
      "lastNameEn",
      "nationalId",
      "birthDate",
      "phone",
    ],
  },
  { title: "การศึกษา", keys: ["school", "grade", "studyPlan", "gpax"] },
  {
    title: "ผู้ปกครอง",
    keys: ["guardianName", "guardianRelation", "guardianPhone"],
  },
  {
    title: "สุขภาพและเสื้อ",
    keys: ["chronicDisease", "drugAllergy", "foodAllergy", "shirtSize"],
  },
];

function display(info: ApplicationInfo, key: keyof ApplicantInfoValues) {
  if (key === "nationalId") {
    return info.nationalIdLast4 ? `ลงท้ายด้วย ${info.nationalIdLast4}` : "-";
  }
  const value = info[key];
  if (key === "birthDate" && value) {
    return new Date(value).toLocaleDateString("th-TH", {
      dateStyle: "long",
      timeZone: "UTC",
    });
  }
  return value || "-";
}

export function ApplicationDetail() {
  const id = useSearchParams().get("id");
  const { data, error, refetch } = useQuery({
    queryKey: ["staff", "application", id],
    queryFn: () => staffApi.application(id!),
    enabled: !!id,
  });

  return (
    <div className="space-y-8">
      <Link
        href="/staff/applications"
        className="link-slide inline-block text-sm underline underline-offset-4"
      >
        กลับไปรายการ
      </Link>
      {!id ? (
        <p role="alert">ไม่พบใบสมัครนี้</p>
      ) : data ? (
        <Detail key={data.id} application={data} />
      ) : (
        <LoadState
          error={error ? errorMessage(error) : undefined}
          retry={() => void refetch()}
        />
      )}
    </div>
  );
}

function Detail({ application }: { application: StaffApplication }) {
  const { info, user, status } = application;
  return (
    <div className="enter grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-8">
        <div className="text-sm">
          <p className="break-words">{user.email}</p>
          <p className="text-muted-foreground">
            {status === "submitted"
              ? `ส่งเมื่อ ${formatTime(application.submittedAt)}`
              : "กำลังกรอก ยังไม่ได้ส่ง"}
          </p>
        </div>
        {info ? (
          groups.map(({ title, keys }) => (
            <section key={title}>
              <h2 className="mb-2 text-lg font-medium">{title}</h2>
              <dl className="grid gap-x-6 sm:grid-cols-2">
                {keys.map((key) => (
                  <div key={key} className="min-w-0 border-t py-2">
                    <dt className="text-sm text-muted-foreground">
                      {infoLabels[key].replace(" (ถ้ามี)", "")}
                    </dt>
                    <dd className="break-words">{display(info, key)}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))
        ) : (
          <p>ยังไม่ได้กรอกข้อมูล</p>
        )}
        <Files application={application} />
      </div>
      {status === "submitted" ? (
        <ReviewForm application={application} />
      ) : (
        <p className="text-sm text-muted-foreground">
          ตรวจได้หลังน้องส่งใบสมัครแล้ว
        </p>
      )}
    </div>
  );
}

function Files({ application }: { application: StaffApplication }) {
  return (
    <section>
      <h2 className="mb-2 text-lg font-medium">เอกสาร</h2>
      <ul className="grid gap-6 sm:grid-cols-2">
        {fileSlots.map(({ type, label }) => {
          const file = application.files.find((f) => f.type === type);
          return (
            <li key={type} className="min-w-0 space-y-2 border-t py-2">
              <h3 className="text-sm text-muted-foreground">{label}</h3>
              {file ? (
                <StoredFile
                  file={file}
                  label={label}
                  applicationId={application.id}
                />
              ) : (
                <p>-</p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function ReviewForm({ application }: { application: StaffApplication }) {
  const client = useQueryClient();
  const { id, reviewedAt, reviewedBy } = application;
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
      const queryKey = ["staff", "application", id];
      await client.cancelQueries({ queryKey });
      client.setQueryData(queryKey, saved);
      void client.invalidateQueries({ queryKey: ["staff", "applications"] });
      void client.invalidateQueries({ queryKey: ["staff", "stats"] });
      return latest.current === sent;
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-lg border p-4 lg:sticky lg:top-4"
    >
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
      <SaveBar isSaving={isSaving} status={status} />
      {reviewedAt && (
        <p className="text-sm text-muted-foreground">
          ตรวจล่าสุดโดย {reviewedBy?.name ?? "บัญชีที่ถูกลบ"}{" "}
          {formatTime(reviewedAt)}
        </p>
      )}
    </form>
  );
}
