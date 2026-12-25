"use client";

import { useRef, useState } from "react";
import { StatusLine } from "@/components/motion/status-line";
import { Swap } from "@/components/motion/swap";
import { Button } from "@/components/ui/button";
import type { ApplicationInfo } from "@/lib/application-api";
import type { StaffApplication } from "@/lib/staff-api";
import { infoLabels, type ApplicantInfoValues } from "@/schemas/applicant-info";
import { InfoEditForm, infoGroups } from "./application-info-form";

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

export function InfoSection({ application }: { application: StaffApplication }) {
  const { info } = application;
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState("");
  const shouldMoveFocus = useRef(false);
  const target = useRef<HTMLElement>(null);
  const setTarget = (element: HTMLElement | null) => {
    target.current = element;
  };

  function showForm(show: boolean, message = "") {
    shouldMoveFocus.current = true;
    setIsEditing(show);
    setMessage(message);
  }

  // ปุ่มที่กดหายไปแล้ว จึงพา focus ไปต้นของมุมมองใหม่ โดยค่อยๆ เลื่อนไป
  function moveFocus() {
    if (!shouldMoveFocus.current) return;
    shouldMoveFocus.current = false;
    const isReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.current?.focus({ preventScroll: true });
    target.current?.scrollIntoView({
      block: "nearest",
      behavior: isReduced ? "auto" : "smooth",
    });
  }

  if (!info) return <p>ยังไม่ได้กรอกข้อมูล</p>;
  if (application.status !== "submitted") return <InfoList info={info} />;

  return (
    <div className="space-y-2">
      <StatusLine message={message} />
      <Swap id={isEditing ? "edit" : "view"} onEntered={moveFocus}>
        {isEditing ? (
          <InfoEditForm
            applicationId={application.id}
            info={info}
            headingRef={setTarget}
            onClose={(isSaved) =>
              showForm(false, isSaved ? "บันทึกข้อมูลแล้ว" : "")
            }
          />
        ) : (
          <div className="space-y-8">
            <Button
              ref={setTarget}
              variant="outline"
              className="scroll-mt-12"
              onClick={() => showForm(true)}
            >
              แก้ไขข้อมูล
            </Button>
            <InfoList info={info} />
          </div>
        )}
      </Swap>
    </div>
  );
}

function InfoList({ info }: { info: ApplicationInfo }) {
  return (
    <div className="space-y-8">
      {infoGroups.map(({ title, keys }) => (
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
      ))}
    </div>
  );
}
