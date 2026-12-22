"use client";

import { useState, type FormEvent } from "react";
import { FileField } from "@/components/application/file-field";
import { StatusLine } from "@/components/motion/status-line";
import { Button } from "@/components/ui/button";

// id ตรงกับ enum FileType ของ backend
const SLOTS = [
  { id: "photo", label: "รูปถ่ายหน้าตรง", allowPdf: false },
  { id: "national_id", label: "สำเนาบัตรประชาชน", allowPdf: true },
  { id: "parent_permission", label: "หนังสืออนุญาตผู้ปกครอง", allowPdf: true },
  { id: "transcript", label: "ใบแสดงผลการเรียน", allowPdf: true },
] as const;

type Slots<T> = Partial<Record<(typeof SLOTS)[number]["id"], T>>;

export function FilesForm() {
  const [files, setFiles] = useState<Slots<File>>({});
  const [errors, setErrors] = useState<Slots<string>>({});
  const [isComplete, setIsComplete] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const missing = SLOTS.filter(({ id }) => !files[id]);
    const nextErrors: Slots<string> = {};
    for (const { id, label } of missing) {
      nextErrors[id] = errors[id] ?? `ยังไม่มีไฟล์ กรุณาเลือก${label}`;
    }
    setErrors(nextErrors);
    setIsComplete(missing.length === 0);
    if (missing[0]) document.getElementById(missing[0].id)?.focus();
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-8">
      {SLOTS.map(({ id, label, allowPdf }) => (
        <FileField
          key={id}
          id={id}
          label={label}
          allowPdf={allowPdf}
          file={files[id]}
          error={errors[id]}
          onChange={(file, error) => {
            setFiles((prev) => ({ ...prev, [id]: file }));
            setErrors((prev) => ({ ...prev, [id]: error }));
            setIsComplete(false);
          }}
        />
      ))}
      <div className="space-y-4">
        <Button type="submit" size="lg">
          ตรวจเอกสาร
        </Button>
        <StatusLine message={isComplete && "เอกสารครบแล้ว (ยังไม่อัปโหลด)"} />
      </div>
    </form>
  );
}
