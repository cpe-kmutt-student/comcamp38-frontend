"use client";

import Link from "next/link";
import {
  type ApplicationData,
  type QuestionSection,
} from "@/lib/application-api";
import { useApplicationData } from "@/lib/application-data";
import { fileSlots } from "@/lib/files";
import { requiredInfo } from "@/schemas/applicant-info";
import { cn } from "@/lib/utils";
import { OverviewSubmit } from "./overview-submit";

// หน้าย่อยทั้งหมดเป็นหน้าร่างสำหรับทดสอบ รอดีไซน์จากฝ่ายกราฟิก
const steps: {
  label: string;
  href: string;
  progress?: (data: ApplicationData) => string;
}[] = [
  { label: "ข้อมูลส่วนตัว", href: "/application/info", progress: infoProgress },
  { label: "เอกสาร", href: "/application/files", progress: fileProgress },
  {
    label: "คำถามลงทะเบียน",
    href: "/application/questions/regis",
    progress: (data) => answerProgress(data, "regis"),
  },
  {
    label: "คำถามวิชาการ",
    href: "/application/questions/academic",
    progress: (data) => answerProgress(data, "academic"),
  },
  { label: "ประกาศผล", href: "/application/result" },
];

function infoProgress({ application: { info } }: ApplicationData) {
  // API ส่งเลขบัตรกลับมาแค่ 4 ตัวท้าย
  const filled = requiredInfo.filter((key) =>
    info?.[key === "nationalId" ? "nationalIdLast4" : key]?.trim(),
  );
  return `กรอกแล้ว ${filled.length}/${requiredInfo.length}`;
}

function fileProgress({ application: { files } }: ApplicationData) {
  return `อัปโหลดแล้ว ${files.length}/${fileSlots.length}`;
}

function answerProgress(
  { application, questions }: ApplicationData,
  section: QuestionSection,
) {
  const answeredIds = new Set(
    application.answers
      .filter((answer) => answer.content.trim())
      .map((answer) => answer.questionId),
  );
  const inSection = questions.filter((q) => q.section === section);
  const answered = inSection.filter((q) => answeredIds.has(q.id));
  return `ตอบแล้ว ${answered.length}/${inSection.length}`;
}

export function Overview() {
  const { data, error, retry, enterClass } = useApplicationData();

  return (
    <>
      <ol className="divide-y overflow-hidden rounded-lg border">
        {steps.map(({ label, href, progress }) => {
          const text = data && progress?.(data);
          return (
            <li key={href}>
              <Link
                href={href}
                className="group flex items-center justify-between gap-4 p-4 transition-colors duration-200 ease-move outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              >
                <span className="transition-transform duration-200 ease-move motion-safe:group-hover:translate-x-1">
                  {label}
                </span>
                {/* จองที่ไว้ก่อนตัวเลขมา */}
                <span className="min-w-28 shrink-0 text-right text-sm text-muted-foreground tabular-nums">
                  {text && (
                    <span className={cn("inline-block", enterClass)}>
                      {text}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <OverviewSubmit data={data} error={error} retry={retry} />
      <p className="text-sm">
        มีปัญหาหรือสงสัยตรงไหน{" "}
        <Link
          href="/application/help"
          className="link-slide underline underline-offset-4"
        >
          ถามพี่ทีมงานได้เลย
        </Link>
      </p>
    </>
  );
}
