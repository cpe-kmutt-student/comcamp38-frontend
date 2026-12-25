import Link from "next/link";
import type { Ref } from "react";
import type { Missing, Question, QuestionSection } from "@/lib/application-api";
import { fileSlots } from "@/lib/files";
import { infoLabels } from "@/schemas/applicant-info";

// รายการที่ server บอกว่ายังขาด
export function OverviewMissing({
  headingRef,
  missing,
  questions,
}: {
  headingRef: Ref<HTMLHeadingElement>;
  missing: Missing;
  questions: Question[];
}) {
  const unanswered = (section: QuestionSection) => {
    const count = questions.filter(
      (q) => q.section === section && missing.questions.includes(q.id),
    ).length;
    return count > 0 && `ยังไม่ตอบ ${count} ข้อ`;
  };

  const items = [
    {
      label: "ข้อมูลส่วนตัว",
      href: "/application/info",
      detail:
        missing.info.length > 0 &&
        `ยังไม่กรอก ${missing.info.map((key) => infoLabels[key]).join(", ")}`,
    },
    {
      label: "เอกสาร",
      href: "/application/files",
      detail:
        missing.files.length > 0 &&
        `ยังไม่มี ${fileSlots
          .filter(({ type }) => missing.files.includes(type))
          .map(({ label }) => label)
          .join(", ")}`,
    },
    {
      label: "คำถามลงทะเบียน",
      href: "/application/questions/regis",
      detail: unanswered("regis"),
    },
    {
      label: "คำถามวิชาการ",
      href: "/application/questions/academic",
      detail: unanswered("academic"),
    },
  ].filter((item) => item.detail);

  return (
    <div className="pt-6">
      <div className="space-y-4 rounded-lg border p-4">
        <h2 ref={headingRef} tabIndex={-1} className="font-medium outline-none">
          ใบสมัครยังไม่ครบ
        </h2>
        <ul className="space-y-3">
          {items.map(({ label, href, detail }) => (
            <li key={href}>
              <Link
                href={href}
                className="link-slide underline underline-offset-4"
              >
                {label}
              </Link>
              <p className="text-sm text-muted-foreground">{detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
