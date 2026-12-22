"use client";

import { useRef, useState } from "react";
import { PendingButton } from "@/components/motion/pending-button";
import { StatusLine } from "@/components/motion/status-line";
import { errorMessage } from "@/lib/application-api";

// ใช้ร่วมกันทั้งฟอร์มข้อมูลส่วนตัวและฟอร์มคำถาม
export function useSave() {
  const isBusy = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState({ message: "", isError: false });

  // คง isError ไว้ ข้อความ error จะได้ไม่เปลี่ยนสีระหว่างจางออก
  const clearStatus = () =>
    setStatus((current) => ({ ...current, message: "" }));

  // run คืน true ถ้าค่าในฟอร์มตอนบันทึกเสร็จตรงกับที่บันทึกไป
  async function save(run: () => Promise<boolean>) {
    // กด Enter ในช่องกรอกส่งฟอร์มซ้ำได้ แม้ปุ่มจะปิดอยู่
    if (isBusy.current) return;
    isBusy.current = true;
    setIsSaving(true);
    clearStatus();
    try {
      const isUpToDate = await run();
      setStatus({
        message: isUpToDate ? "บันทึกแล้ว" : "มีการแก้ไขที่ยังไม่บันทึก",
        isError: false,
      });
    } catch (error) {
      setStatus({ message: errorMessage(error), isError: true });
    } finally {
      isBusy.current = false;
      setIsSaving(false);
    }
  }

  const showInvalid = () =>
    setStatus({ message: "ยังไม่บันทึก มีช่องที่ต้องแก้", isError: true });

  return { isSaving, status, save, clearStatus, showInvalid };
}

export function SaveBar({
  isSaving,
  status,
}: Pick<ReturnType<typeof useSave>, "isSaving" | "status">) {
  return (
    <div className="space-y-4">
      <PendingButton
        type="submit"
        size="lg"
        isPending={isSaving}
        pendingText="กำลังบันทึก"
      >
        บันทึก
      </PendingButton>
      <StatusLine {...status} />
    </div>
  );
}

export function SubmittedNotice() {
  return <p className="text-sm">ส่งใบสมัครแล้ว แก้ไขไม่ได้</p>;
}
