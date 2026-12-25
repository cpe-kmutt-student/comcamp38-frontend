"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LoadState } from "@/components/application/load-state";
import { StoredFile } from "@/components/application/stored-file";
import { errorMessage } from "@/lib/application-api";
import { fileSlots } from "@/lib/files";
import { formatTime, type StaffApplication } from "@/lib/staff-api";
import { applicationQuery } from "./application-cache";
import { InfoSection } from "./application-info";
import { ReviewForm } from "./application-review-form";
import { ResultForm } from "./result-form";

export function ApplicationDetail() {
  const id = useSearchParams().get("id");
  const { data, error, refetch } = useQuery(applicationQuery(id));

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
  const { user, status } = application;
  return (
    <div className="enter grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-8">
        <div className="text-sm">
          <p className="break-words">{user.email}</p>
          <p className="text-muted-foreground">
            {status === "submitted"
              ? `ส่งเมื่อ ${formatTime(application.submittedAt)}`
              : "กำลังกรอก ยังไม่ได้ส่ง"}
          </p>
        </div>
        <InfoSection application={application} />
        <Files application={application} />
      </div>
      {status === "submitted" ? (
        <div className="min-w-0 space-y-6 lg:sticky lg:top-4">
          <ReviewForm application={application} />
          <ResultForm application={application} />
        </div>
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
