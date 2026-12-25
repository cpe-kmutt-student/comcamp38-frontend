"use client";

import { useRef, type ChangeEvent } from "react";
import { FormField } from "@/components/application/form-field";
import { StoredFile } from "@/components/application/stored-file";
import { Swap } from "@/components/motion/swap";
import { Button, buttonVariants } from "@/components/ui/button";
import type { ApplicationFile } from "@/lib/application-api";
import { cn } from "@/lib/utils";

const MAX_MB = 10; // ตรงกับ backend
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function FileField({
  id,
  label,
  allowPdf,
  file,
  error,
  isUploading,
  isDisabled,
  isLocked,
  onSelect,
  onReject,
  onRemove,
}: {
  id: string;
  label: string;
  allowPdf: boolean;
  file?: ApplicationFile;
  error?: string;
  isUploading: boolean;
  isDisabled: boolean; // มีช่องอื่นกำลังทำงาน
  isLocked: boolean; // ส่งใบสมัครแล้ว หรือไม่ได้เปิดรับ
  onSelect: (file: File) => void;
  onReject: (error: string) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const types = allowPdf ? [...IMAGE_TYPES, "application/pdf"] : IMAGE_TYPES;
  const typeNames = allowPdf ? "JPG, PNG, WebP หรือ PDF" : "JPG, PNG หรือ WebP";

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.files?.[0];
    event.target.value = ""; // ให้เลือกไฟล์เดิมซ้ำได้
    if (!next) return;
    if (!types.includes(next.type)) {
      onReject(`ใช้ไฟล์ชนิดนี้ไม่ได้ กรุณาเลือกไฟล์ ${typeNames}`);
    } else if (next.size > MAX_MB * 1024 * 1024) {
      onReject(`ไฟล์ใหญ่เกิน ${MAX_MB} MB กรุณาลดขนาดไฟล์หรือเลือกไฟล์อื่น`);
    } else {
      onSelect(next);
    }
  }

  const buttonText = isUploading
    ? "กำลังอัปโหลด"
    : file
      ? "เปลี่ยนไฟล์"
      : "เลือกไฟล์";

  return (
    <FormField id={id} label={label} error={error}>
      <p id={`${id}-hint`} className="text-sm text-muted-foreground">
        {typeNames} ไม่เกิน {MAX_MB} MB
      </p>
      {/* flow-root กัน margin ติดลบของ Swap ไปหักระยะห่างรอบๆ */}
      <div className="flow-root">
        <Swap id={file ? file.updatedAt : "empty"}>
          {file ? (
            <div className="pb-2">
              <StoredFile file={file} label={label} />
            </div>
          ) : (
            isLocked && <p className="text-sm">ไม่มีไฟล์</p>
          )}
        </Swap>
        {!isLocked && (
          <div className="relative flex gap-2">
            {/* ซ่อน input เพราะข้อความ "No file chosen" ของเบราว์เซอร์ไม่ตรงกับไฟล์ที่บันทึกไว้ */}
            <input
              ref={inputRef}
              id={id}
              type="file"
              accept={types.join(",")}
              // ไม่ใช้ disabled เพราะโฟกัสจะหลุดระหว่างอัปโหลด
              aria-disabled={isDisabled}
              onClick={(event) => isDisabled && event.preventDefault()}
              aria-invalid={!!error}
              aria-describedby={error ? `${id}-hint ${id}-error` : `${id}-hint`}
              onChange={handleChange}
              className="peer sr-only"
            />
            <label
              htmlFor={id}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "cursor-pointer peer-focus-visible:border-ring peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50",
                isDisabled && "cursor-default opacity-50",
              )}
            >
              {/* ซ้อนทุกข้อความในช่องเดียว ปุ่มจึงกว้างเท่าเดิม */}
              <span className="grid place-items-center">
                {["เลือกไฟล์", "เปลี่ยนไฟล์", "กำลังอัปโหลด"].map((text) => (
                  <span
                    key={text}
                    aria-hidden={text !== buttonText}
                    className={cn(
                      "col-start-1 row-start-1 transition-opacity duration-200 ease-enter",
                      text !== buttonText && "opacity-0",
                    )}
                  >
                    {text}
                  </span>
                ))}
              </span>
            </label>
            <Button
              type="button"
              variant="ghost"
              aria-label={`ลบไฟล์ ${label}`}
              inert={!file}
              disabled={isDisabled}
              className={cn(!file && "opacity-0")}
              onClick={() => {
                onRemove();
                inputRef.current?.focus(); // ปุ่มลบจะหายไป ย้ายโฟกัสกลับมาที่ช่องไฟล์
              }}
            >
              ลบไฟล์
            </Button>
          </div>
        )}
      </div>
    </FormField>
  );
}
