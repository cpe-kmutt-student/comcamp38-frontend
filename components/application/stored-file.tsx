"use client";

import { useState } from "react";
import type { ApplicationFile } from "@/lib/application-api";
import { fileUrl, formatSize, isImage } from "@/lib/files";

// ไฟล์ที่อยู่ในระบบแล้ว ใช้ทั้งหน้าน้องและหน้าทีมงาน
export function StoredFile({
  file,
  label,
  applicationId,
}: {
  file: ApplicationFile;
  label: string;
  applicationId?: string;
}) {
  const [isBroken, setIsBroken] = useState(false);
  const url = fileUrl(file, applicationId);
  return (
    <div className="space-y-2">
      {isImage(file) &&
        (isBroken ? (
          <p className="grid h-48 place-items-center rounded-md border text-sm text-muted-foreground">
            โหลดรูปไม่ได้
          </p>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- รูปต้อง login ก่อนเปิด next/image โหลดแทนไม่ได้
          <img
            src={url}
            alt={label}
            onError={() => setIsBroken(true)}
            // ความสูงคงที่ รูปโหลดเสร็จแล้วหน้าจะไม่ขยับ
            className="block h-48 w-full rounded-md border object-contain"
          />
        ))}
      <p className="text-sm wrap-anywhere">
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          aria-label={`เปิด${label} ในแท็บใหม่`}
          className="link-slide underline underline-offset-4"
        >
          {file.originalName || "เปิดไฟล์"}
        </a>{" "}
        ({formatSize(file.sizeBytes)})
      </p>
    </div>
  );
}
