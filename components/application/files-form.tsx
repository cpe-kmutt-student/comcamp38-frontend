"use client";

import { useRef, useState } from "react";
import { FileField } from "@/components/application/file-field";
import { FormFrame } from "@/components/application/form-frame";
import { LoadState } from "@/components/application/load-state";
import { StatusLine } from "@/components/motion/status-line";
import {
  applicationApi,
  errorMessage,
  type Application,
} from "@/lib/application-api";
import { useApplicationData } from "@/lib/application-data";
import { fileSlots, type FileType } from "@/lib/files";
import { getLock } from "@/lib/period";

export function FilesForm() {
  const { data, error, retry, enterClass } = useApplicationData();
  const lock = data ? getLock(data.application) : null;
  return (
    <div>
      {data ? (
        <FormFrame lock={lock} enterClass={enterClass}>
          <FileFields application={data.application} isLocked={!!lock} />
        </FormFrame>
      ) : (
        <LoadState error={error} retry={retry} />
      )}
    </div>
  );
}

// เลือกไฟล์แล้วอัปโหลดทันที ไม่มีปุ่มบันทึก
function FileFields({
  application,
  isLocked,
}: {
  application: Application;
  isLocked: boolean;
}) {
  const { setApplication, retry } = useApplicationData();
  const [errors, setErrors] = useState<Partial<Record<FileType, string>>>({});
  const [busy, setBusy] = useState<{ type: FileType; isUpload: boolean }>();
  const [message, setMessage] = useState("");
  // ทำทีละไฟล์ คำตอบเก่าที่มาถึงทีหลังจะได้ไม่ทับของใหม่
  const isBusy = useRef(false);

  const setError = (type: FileType, error?: string) =>
    setErrors((current) => ({ ...current, [type]: error }));

  async function run(
    type: FileType,
    isUpload: boolean,
    call: () => Promise<Application>,
  ) {
    if (isBusy.current) return;
    isBusy.current = true;
    setBusy({ type, isUpload });
    setError(type);
    setMessage("");
    try {
      const next = await call();
      await setApplication(next);
      setMessage(
        isUpload
          ? `บันทึกไฟล์แล้ว มี ${next.files.length} จาก ${fileSlots.length} รายการ`
          : "ลบไฟล์แล้ว",
      );
    } catch (error) {
      setError(type, errorMessage(error));
      retry(); // อาจเพิ่งปิดรับหรือส่งจากแท็บอื่นไปแล้ว
    } finally {
      isBusy.current = false;
      setBusy(undefined);
    }
  }

  return (
    <div className="space-y-8">
      {fileSlots.map(({ type, label, allowPdf }) => (
        <FileField
          key={type}
          id={type}
          label={label}
          allowPdf={allowPdf}
          file={application.files.find((file) => file.type === type)}
          error={errors[type]}
          isUploading={busy?.type === type && busy.isUpload}
          isDisabled={!!busy}
          isLocked={isLocked}
          onSelect={(file) =>
            void run(type, true, () => applicationApi.uploadFile(type, file))
          }
          onReject={(error) => setError(type, error)}
          onRemove={() =>
            void run(type, false, () => applicationApi.removeFile(type))
          }
        />
      ))}
      {!isLocked && <StatusLine message={message} />}
    </div>
  );
}
