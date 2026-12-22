"use client";

import { useIsPresent } from "motion/react";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { FormField } from "@/components/application/form-field";
import { Reveal } from "@/components/motion/reveal";
import { Swap } from "@/components/motion/swap";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

// ตรงกับ enum ApplicationResult ใน prisma/schema.prisma ของ backend
const RESULTS = ["pending", "passed", "reserved", "failed"] as const;
type ApplicationResult = (typeof RESULTS)[number];

const RESULT_TEXT: Record<ApplicationResult, { title: string; body: string }> =
  {
    pending: {
      title: "ยังไม่ประกาศผล",
      body: "เมื่อประกาศผลแล้ว ผลของคุณจะแสดงที่หน้านี้",
    },
    passed: {
      title: "คุณผ่านการคัดเลือก",
      body: "ยินดีด้วย เลือกได้ว่าจะยืนยันสิทธิ์หรือสละสิทธิ์",
    },
    reserved: {
      title: "คุณอยู่ในรายชื่อสำรอง",
      body: "ขอบคุณที่ตั้งใจสมัคร หากมีที่ว่าง ทีมงานจะพิจารณาจากรายชื่อสำรอง",
    },
    failed: {
      title: "ครั้งนี้คุณยังไม่ผ่านการคัดเลือก",
      body: "ขอบคุณที่สนใจและตั้งใจทำใบสมัคร ผลครั้งนี้ไม่ได้ตัดสินความสามารถทั้งหมดของคุณ",
    },
  };

const SLIP_TYPES = ["image/jpeg", "image/png"];

export function ResultDraft() {
  const [result, setResult] = useState<ApplicationResult>("pending");
  const [round, setRound] = useState(0);

  return (
    <>
      <div className="space-y-2 rounded-lg border border-dashed p-4">
        <Label htmlFor="test-result">สถานะสำหรับทดสอบ</Label>
        <NativeSelect
          id="test-result"
          value={result}
          onChange={(e) => {
            setResult(e.target.value as ApplicationResult);
            setRound(round + 1);
          }}
        >
          {RESULTS.map((value) => (
            <NativeSelectOption key={value} value={value}>
              {value}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <ResultView result={result} round={round} />
    </>
  );
}

// ระหว่างจางออกจะกดหรือ focus ข้างในไม่ได้ ปุ่มจึงไม่ทำงานซ้ำ
function LeavingGuard({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  const isPresent = useIsPresent();
  return (
    <div inert={!isPresent} className={className}>
      {children}
    </div>
  );
}

export function ResultView({
  result,
  round = 0,
}: {
  result: ApplicationResult;
  round?: number; // เปลี่ยนเลขเพื่อเริ่มขั้นตอนตอบรับใหม่
}) {
  const { title, body } = RESULT_TEXT[result];

  return (
    <div>
      {/* role="status" อยู่นอก Swap ให้โปรแกรมอ่านจอเห็นข้อความเปลี่ยน */}
      <div role="status" className="flow-root">
        <Swap id={result}>
          <div className="space-y-2">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p>{body}</p>
          </div>
        </Swap>
      </div>
      <Reveal show={result === "passed"}>
        {/* key ใหม่ทำให้รีเซ็ตเสมอ แม้สลับกลับมาก่อนของเก่าจางหมด */}
        <LeavingGuard key={round} className="pt-6">
          <PassedFlow />
        </LeavingGuard>
      </Reveal>
    </div>
  );
}

type Step =
  | "choose"
  | "deposit"
  | "decline"
  | "declineConfirm"
  | "confirmed"
  | "declined";

const STEP_TITLE: Record<Step, string> = {
  choose: "เลือกการตอบรับ",
  deposit: "ยืนยันสิทธิ์",
  decline: "สละสิทธิ์",
  declineConfirm: "ยืนยันการสละสิทธิ์",
  confirmed: "ยืนยันสิทธิ์แล้ว (จำลอง)",
  declined: "สละสิทธิ์แล้ว (จำลอง)",
};

function PassedFlow() {
  const [step, setStep] = useState<Step>("choose");
  const [slip, setSlip] = useState<File | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shouldFocus = useRef(false);

  function goTo(next: Step) {
    shouldFocus.current = true;
    setStep(next);
    setError(undefined);
  }

  // ปุ่มที่เพิ่งกดหายไปแล้ว จึงย้าย focus ไปหัวข้อใหม่ (ไม่ทำตอนเปิดครั้งแรก)
  function focusHeading() {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    headingRef.current?.focus();
  }

  function handleSlipChange(input: HTMLInputElement) {
    const file = input.files?.[0] ?? null;
    const valid = !file || SLIP_TYPES.includes(file.type);
    if (!valid) input.value = "";
    setSlip(valid ? file : null);
    setError(valid ? undefined : "ใช้ได้เฉพาะไฟล์ JPG หรือ PNG");
  }

  function submitDeposit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (slip) return goTo("confirmed");
    setError("กรุณาแนบสลิป (JPG หรือ PNG)");
    e.currentTarget.querySelector("input")?.focus();
  }

  function submitReason(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (reason.trim()) return goTo("declineConfirm");
    setError("กรุณากรอกเหตุผล");
    e.currentTarget.querySelector("textarea")?.focus();
  }

  return (
    <section aria-labelledby="step-title" className="flow-root border-t pt-6">
      <Swap id={step} onEntered={focusHeading}>
        <LeavingGuard className="space-y-4">
          <h3
            id="step-title"
            ref={headingRef}
            tabIndex={-1}
            className="font-semibold outline-none"
          >
            {STEP_TITLE[step]}
          </h3>

          {step === "choose" && (
            <div className="flex flex-wrap gap-2">
              <Button size="lg" onClick={() => goTo("deposit")}>
                ยืนยันสิทธิ์
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => goTo("decline")}
              >
                สละสิทธิ์
              </Button>
            </div>
          )}

          {step === "deposit" && (
            <form noValidate onSubmit={submitDeposit} className="space-y-4">
              <p>จำนวนเงินมัดจำ: รอสรุป</p>
              <FormField
                id="slip"
                label="สลิปการโอน (JPG หรือ PNG)"
                error={error}
              >
                <Input
                  id="slip"
                  type="file"
                  accept={SLIP_TYPES.join(",")}
                  aria-required
                  aria-invalid={!!error}
                  aria-describedby={
                    error ? "slip-error slip-note" : "slip-note"
                  }
                  onChange={(e) => handleSlipChange(e.currentTarget)}
                />
              </FormField>
              <p id="slip-note" className="text-sm text-muted-foreground">
                หน้าทดสอบ ไฟล์จะไม่ถูกอัปโหลด
              </p>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" size="lg">
                  ส่งสลิปและยืนยันสิทธิ์
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => {
                    // ช่องเลือกไฟล์จะว่างเมื่อกลับมาใหม่ จึงล้างไฟล์ให้ตรงกัน
                    setSlip(null);
                    goTo("choose");
                  }}
                >
                  ย้อนกลับ
                </Button>
              </div>
            </form>
          )}

          {step === "decline" && (
            <form noValidate onSubmit={submitReason} className="space-y-4">
              <FormField id="reason" label="เหตุผลที่สละสิทธิ์" error={error}>
                <Textarea
                  id="reason"
                  value={reason}
                  aria-required
                  aria-invalid={!!error}
                  aria-describedby={error ? "reason-error" : undefined}
                  onChange={(e) => {
                    setReason(e.target.value);
                    setError(undefined);
                  }}
                />
              </FormField>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" size="lg">
                  ถัดไป
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => goTo("choose")}
                >
                  ย้อนกลับ
                </Button>
              </div>
            </form>
          )}

          {step === "declineConfirm" && (
            <>
              <p>แน่ใจหรือไม่ว่าต้องการสละสิทธิ์เข้าค่าย</p>
              <p className="wrap-anywhere whitespace-pre-wrap">
                เหตุผล: {reason.trim()}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="lg"
                  variant="destructive"
                  onClick={() => goTo("declined")}
                >
                  ยืนยันสละสิทธิ์
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => goTo("decline")}
                >
                  ย้อนกลับ
                </Button>
              </div>
            </>
          )}

          {(step === "confirmed" || step === "declined") && (
            <p>นี่เป็นการทดสอบ ยังไม่มีการส่งข้อมูลจริง</p>
          )}
        </LeavingGuard>
      </Swap>
    </section>
  );
}
