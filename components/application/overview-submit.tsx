"use client";

import { useRef, useState } from "react";
import { PendingButton } from "@/components/motion/pending-button";
import { Reveal } from "@/components/motion/reveal";
import { StatusLine } from "@/components/motion/status-line";
import { Swap } from "@/components/motion/swap";
import { Button } from "@/components/ui/button";
import {
  ApiError,
  applicationApi,
  errorMessage,
  type Application,
  type ApplicationData,
  type Missing,
} from "@/lib/application-api";
import { useApplicationData } from "@/lib/application-data";
import { LoadState } from "./load-state";
import { OverviewMissing } from "./overview-missing";

const thaiTime = new Intl.DateTimeFormat("th-TH", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Asia/Bangkok",
});

export function OverviewSubmit({
  data,
  error: loadError,
  retry,
}: {
  data?: ApplicationData;
  error?: string;
  retry: () => void;
}) {
  const { setApplication } = useApplicationData();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string>();
  const [missing, setMissing] = useState<Missing>();

  // ปุ่มเก่ายังกดได้ระหว่างจางออก จึงใช้ ref กันส่งซ้ำและกันส่งหลังกดย้อนกลับ
  const canSubmit = useRef(false);
  const shouldMoveFocus = useRef(false);
  const viewTarget = useRef<HTMLElement>(null);
  const missingTarget = useRef<HTMLHeadingElement>(null);
  const setViewTarget = (element: HTMLElement | null) => {
    viewTarget.current = element;
  };

  const application = data?.application;
  const view = !application
    ? loadError
      ? "error"
      : "loading"
    : application.status === "submitted"
      ? "submitted"
      : isConfirming
        ? "confirm"
        : "draft";

  function showConfirm(show: boolean) {
    canSubmit.current = show;
    shouldMoveFocus.current = true;
    setIsConfirming(show);
    setError(undefined);
    setMissing(undefined);
  }

  async function showSubmitted(result: Application) {
    shouldMoveFocus.current = true;
    await setApplication(result);
  }

  async function submit() {
    if (!canSubmit.current) return;
    canSubmit.current = false;
    setIsPending(true);
    setError(undefined);
    try {
      await showSubmitted(await applicationApi.submit());
    } catch (cause) {
      if (cause instanceof ApiError && cause.missing) {
        showConfirm(false);
        setMissing(cause.missing);
      } else {
        // อาจส่งสำเร็จแล้วแต่คำตอบมาไม่ถึง หรือส่งจากแท็บอื่นไปแล้ว
        const latest = await applicationApi.getApplication().catch(() => null);
        if (latest?.status === "submitted") {
          await showSubmitted(latest);
        } else {
          setError(errorMessage(cause));
          canSubmit.current = true;
        }
      }
    }
    setIsPending(false);
  }

  function moveFocus() {
    const target = missingTarget.current ?? viewTarget.current;
    if (!shouldMoveFocus.current || !target) return;
    shouldMoveFocus.current = false;
    target.focus();
  }

  return (
    <section aria-label="ส่งใบสมัคร">
      <Swap id={view} onEntered={moveFocus}>
        {(view === "loading" || view === "error") && (
          <LoadState
            error={loadError}
            retry={() => {
              shouldMoveFocus.current = true;
              retry();
            }}
          />
        )}

        {view === "draft" && (
          <div className="space-y-4">
            <p>สถานะ: ยังไม่ส่ง</p>
            <p className="text-sm text-muted-foreground">
              ตอนนี้ยังอัปโหลดเอกสารไม่ได้ ระบบจึงยังไม่ตรวจเอกสารตอนส่ง
            </p>
            <Button
              ref={setViewTarget}
              size="lg"
              onClick={() => showConfirm(true)}
            >
              ส่งใบสมัคร
            </Button>
          </div>
        )}

        {view === "confirm" && (
          <div className="space-y-4">
            <h2
              ref={setViewTarget}
              tabIndex={-1}
              className="font-medium outline-none"
            >
              ส่งแล้วแก้ไขไม่ได้
            </h2>
            <p className="text-sm text-muted-foreground">
              ตรวจข้อมูลและคำตอบให้เรียบร้อยก่อนส่ง ตอนนี้ระบบยังไม่ตรวจเอกสาร
            </p>
            <div className="flex flex-wrap gap-2">
              <PendingButton
                size="lg"
                isPending={isPending}
                pendingText="กำลังส่ง"
                onClick={submit}
              >
                ยืนยันส่งใบสมัคร
              </PendingButton>
              <Button
                size="lg"
                variant="outline"
                disabled={isPending}
                onClick={() => showConfirm(false)}
              >
                ย้อนกลับ
              </Button>
            </div>
            <StatusLine message={error} isError />
          </div>
        )}

        {view === "submitted" && (
          <div className="space-y-2">
            <h2
              ref={setViewTarget}
              tabIndex={-1}
              className="font-medium outline-none"
            >
              สถานะ: ส่งแล้ว
            </h2>
            {application?.submittedAt && (
              <p className="tabular-nums">
                ส่งเมื่อ {thaiTime.format(new Date(application.submittedAt))}
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              แก้ไขใบสมัครไม่ได้แล้ว ระบบยังไม่ได้ตรวจเอกสาร เพราะยังไม่เปิดอัปโหลด
            </p>
          </div>
        )}
      </Swap>

      <Reveal show={!!missing}>
        {missing && data && (
          <OverviewMissing
            headingRef={missingTarget}
            missing={missing}
            questions={data.questions}
          />
        )}
      </Reveal>
    </section>
  );
}
