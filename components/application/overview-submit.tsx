"use client";

import Link from "next/link";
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
  type Period,
} from "@/lib/application-api";
import { useApplicationData } from "@/lib/application-data";
import { formatThaiTime, getLock, periodDates } from "@/lib/period";
import { listUnsaved, type UnsavedForm } from "@/lib/unsaved";
import { useAuth } from "@/lib/use-auth";
import { LoadState } from "./load-state";
import { OverviewMissing } from "./overview-missing";

const unsavedPages: Record<UnsavedForm, { label: string; href: string }> = {
  info: { label: "ข้อมูลส่วนตัว", href: "/application/info" },
  regis: { label: "คำถามลงทะเบียน", href: "/application/questions/regis" },
  academic: { label: "คำถามวิชาการ", href: "/application/questions/academic" },
};

function PeriodDates({ period }: { period: Period }) {
  const dates = periodDates(period);
  if (dates.length === 0) return null;
  return (
    <dl className="space-y-1 text-sm">
      {dates.map(({ label, at }) => (
        <div key={label} className="flex flex-wrap gap-x-2">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="tabular-nums">{formatThaiTime(at)}</dd>
        </div>
      ))}
    </dl>
  );
}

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
  const [unsaved, setUnsaved] = useState<UnsavedForm[]>([]);
  const userId = useAuth().user?.id;

  // ปุ่มเก่ายังกดได้ระหว่างจางออก จึงใช้ ref กันส่งซ้ำและกันส่งหลังกดย้อนกลับ
  const canSubmit = useRef(false);
  const shouldMoveFocus = useRef(false);
  const viewTarget = useRef<HTMLElement>(null);
  const missingTarget = useRef<HTMLHeadingElement>(null);
  const setViewTarget = (element: HTMLElement | null) => {
    viewTarget.current = element;
  };

  const application = data?.application;
  const lock = application ? getLock(application) : null;
  const view = !application
    ? loadError
      ? "error"
      : "loading"
    : (lock ?? (isConfirming ? "confirm" : "draft"));

  function showConfirm(show: boolean) {
    canSubmit.current = show;
    shouldMoveFocus.current = true;
    setIsConfirming(show);
    setError(undefined);
    setMissing(undefined);
    if (show && userId) setUnsaved(listUnsaved(userId));
  }

  async function showLatest(result: Application) {
    shouldMoveFocus.current = true;
    await setApplication(result);
  }

  async function submit() {
    if (!canSubmit.current) return;
    canSubmit.current = false;
    setIsPending(true);
    setError(undefined);
    try {
      await showLatest(await applicationApi.submit());
    } catch (cause) {
      if (cause instanceof ApiError && cause.missing) {
        showConfirm(false);
        setMissing(cause.missing);
      } else {
        // อาจส่งสำเร็จแล้วแต่คำตอบมาไม่ถึง ส่งจากแท็บอื่นไปแล้ว หรือเพิ่งปิดรับ
        const latest = await applicationApi.getApplication().catch(() => null);
        if (latest && getLock(latest)) {
          await showLatest(latest);
          setIsConfirming(false);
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
            {application && <PeriodDates period={application.period} />}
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
              ตรวจข้อมูล เอกสาร และคำตอบให้เรียบร้อยก่อนส่ง
            </p>
            {unsaved.length > 0 && (
              <div className="space-y-2 text-sm">
                <p>
                  พบข้อมูลที่ยังไม่ได้บันทึกบนอุปกรณ์นี้ ถ้าส่งตอนนี้
                  ส่วนนี้จะไม่ถูกส่งไปด้วย
                </p>
                <ul className="flex flex-wrap gap-x-4 gap-y-2">
                  {unsaved.map((form) => (
                    <li key={form}>
                      <Link
                        href={unsavedPages[form].href}
                        className="link-slide underline underline-offset-4"
                      >
                        {unsavedPages[form].label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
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

        {(view === "before" || view === "closed") && application && (
          <div className="space-y-4">
            <div className="space-y-2">
              <h2
                ref={setViewTarget}
                tabIndex={-1}
                className="font-medium outline-none"
              >
                {view === "before" ? "ยังไม่เปิดรับสมัคร" : "ปิดรับสมัครแล้ว"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {view === "before"
                  ? "น้องจะกรอกและส่งใบสมัครได้เมื่อเปิดรับ"
                  : "น้องยังไม่ได้ส่งใบสมัคร ตอนนี้แก้ไขหรือส่งไม่ได้แล้ว"}
              </p>
            </div>
            <PeriodDates period={application.period} />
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
                ส่งเมื่อ {formatThaiTime(application.submittedAt)}
              </p>
            )}
            <p className="text-sm text-muted-foreground">
              แก้ไขใบสมัครไม่ได้แล้ว
            </p>
            {application && <PeriodDates period={application.period} />}
          </div>
        )}
      </Swap>

      <Reveal show={!!missing && !lock}>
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
