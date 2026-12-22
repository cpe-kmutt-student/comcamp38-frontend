"use client";

import { useEffect, useRef, type ChangeEvent } from "react";
import { FormField } from "@/components/application/form-field";
import { Swap } from "@/components/motion/swap";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MAX_MB = 5; // ตัวเลขร่าง
const MB = 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png"];

function formatSize(bytes: number) {
  return bytes < MB
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / MB).toFixed(1)} MB`;
}

function ImagePreview({ file }: { file: File }) {
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (ref.current) ref.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    // eslint-disable-next-line @next/next/no-img-element -- ไฟล์ในเครื่อง next/image ช่วยอะไรไม่ได้
    <img
      ref={ref}
      alt="ตัวอย่างรูปที่เลือก"
      // ความสูงคงที่ รูปโหลดเสร็จแล้วหน้าจะไม่ขยับ
      className="block h-48 w-full rounded-md border object-contain"
    />
  );
}

export function FileField({
  id,
  label,
  allowPdf,
  file,
  error,
  onChange,
}: {
  id: string;
  label: string;
  allowPdf: boolean;
  file?: File;
  error?: string;
  onChange: (file?: File, error?: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const types = allowPdf ? [...IMAGE_TYPES, "application/pdf"] : IMAGE_TYPES;
  const fileKey = file
    ? `${file.name}-${file.size}-${file.lastModified}`
    : "empty";
  const typeNames = allowPdf ? "JPG, PNG หรือ PDF" : "JPG หรือ PNG";

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.files?.[0];
    event.target.value = ""; // ให้เลือกไฟล์เดิมซ้ำได้หลังลบ
    if (!next) return;
    if (!types.includes(next.type)) {
      onChange(undefined, `ใช้ไฟล์ชนิดนี้ไม่ได้ กรุณาเลือกไฟล์ ${typeNames}`);
    } else if (next.size > MAX_MB * MB) {
      onChange(undefined, `ไฟล์ใหญ่เกิน ${MAX_MB} MB กรุณาลดขนาดไฟล์หรือเลือกไฟล์อื่น`);
    } else {
      onChange(next);
    }
  }

  const text =
    "col-start-1 row-start-1 transition-opacity duration-200 ease-enter";

  return (
    <FormField id={id} label={label} error={error}>
      <p id={`${id}-hint`} className="text-sm text-muted-foreground">
        {typeNames} ไม่เกิน {MAX_MB} MB
      </p>
      {/* flow-root กัน margin ติดลบของ Swap ไปหักระยะห่างรอบๆ */}
      <div className="flow-root">
        <Swap id={fileKey}>
          {file && (
            <div className="space-y-2 pb-2">
              {file.type.startsWith("image/") && <ImagePreview file={file} />}
              <p id={`${id}-file`} className="text-sm wrap-anywhere">
                {file.name} ({formatSize(file.size)})
              </p>
            </div>
          )}
        </Swap>
        <div className="relative flex gap-2">
          {/* ซ่อน input เพราะข้อความ "No file chosen" ของเบราว์เซอร์ไม่ตรงกับไฟล์ที่เลือกไว้ */}
          <input
            ref={inputRef}
            id={id}
            type="file"
            accept={types.join(",")}
            aria-invalid={!!error}
            aria-describedby={[
              `${id}-hint`,
              file && `${id}-file`,
              error && `${id}-error`,
            ]
              .filter(Boolean)
              .join(" ")}
            onChange={handleChange}
            className="peer sr-only"
          />
          <label
            htmlFor={id}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "cursor-pointer peer-focus-visible:border-ring peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50",
            )}
          >
            {/* ซ้อนสองข้อความในช่องเดียว ปุ่มจึงกว้างเท่าเดิม */}
            <span className="grid place-items-center">
              <span
                aria-hidden={!!file}
                className={cn(text, file && "opacity-0")}
              >
                เลือกไฟล์
              </span>
              <span
                aria-hidden={!file}
                className={cn(text, !file && "opacity-0")}
              >
                เปลี่ยนไฟล์
              </span>
            </span>
          </label>
          <Button
            type="button"
            variant="ghost"
            aria-label={`ลบไฟล์ ${label}`}
            inert={!file}
            className={cn(!file && "opacity-0")}
            onClick={() => {
              onChange();
              inputRef.current?.focus(); // ปุ่มลบหายไป ย้ายโฟกัสกลับมาที่ช่องไฟล์
            }}
          >
            ลบไฟล์
          </Button>
        </div>
      </div>
    </FormField>
  );
}
