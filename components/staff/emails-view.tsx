"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { LoadState } from "@/components/application/load-state";
import { PendingButton } from "@/components/motion/pending-button";
import { Reveal } from "@/components/motion/reveal";
import { StatusLine } from "@/components/motion/status-line";
import { errorMessage } from "@/lib/application-api";
import { exit, resize } from "@/lib/motion";
import { formatTime, staffApi, type EmailQueue } from "@/lib/staff-api";

type FailedEmail = EmailQueue["failed"][number];

const queryKey = ["staff", "emails"];

const typeLabels: Record<FailedEmail["type"], string> = {
  application_received: "แจ้งว่าได้รับใบสมัคร",
  help_replied: "แจ้งว่าพี่ตอบคำถามแล้ว",
};

export function EmailsView() {
  const { data, error, refetch } = useQuery({
    queryKey,
    queryFn: staffApi.emails,
    refetchInterval: 60_000,
  });
  if (!data) {
    return (
      <LoadState
        error={error ? errorMessage(error) : undefined}
        retry={() => void refetch()}
      />
    );
  }
  return (
    <div className="enter max-w-2xl space-y-10">
      <dl className="divide-y">
        <Line label="การส่งอีเมล">
          {data.enabled ? "ตั้งค่าแล้ว" : "ยังไม่ได้ตั้งค่า อีเมลจะรอในคิว"}
        </Line>
        <Line label="ส่งใน 24 ชั่วโมงที่ผ่านมา">
          {data.sentLast24h.toLocaleString("th-TH")} จาก{" "}
          {data.dailyLimit.toLocaleString("th-TH")} ฉบับ
        </Line>
        <Line label="รอส่ง">{data.pending.toLocaleString("th-TH")} ฉบับ</Line>
      </dl>
      <FailedEmails queue={data} />
    </div>
  );
}

function Line({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium tabular-nums">{children}</dd>
    </div>
  );
}

function FailedEmails({ queue }: { queue: EmailQueue }) {
  const { failed, failedCount } = queue;
  const client = useQueryClient();
  const isBusy = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [failure, setFailure] = useState<{ id: string; message: string }>();

  async function retry({ id, user }: FailedEmail) {
    if (isBusy.current) return;
    isBusy.current = true;
    setPendingId(id);
    setMessage("");
    setFailure(undefined);
    try {
      const saved = await staffApi.retryEmail(id);
      await client.cancelQueries({ queryKey });
      client.setQueryData(queryKey, saved);
      setMessage(`นำอีเมลถึง ${user.email} กลับเข้าคิวแล้ว`);
      // แถวที่กดกำลังจะหายไป
      headingRef.current?.focus({ preventScroll: true });
    } catch (error) {
      setFailure({ id, message: errorMessage(error) });
    } finally {
      isBusy.current = false;
      setPendingId(null);
    }
  }

  return (
    <section className="space-y-4">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-lg font-medium outline-none"
      >
        ส่งไม่สำเร็จ {failedCount.toLocaleString("th-TH")} ฉบับ
      </h2>
      <div className="wrap-anywhere">
        <StatusLine message={message} />
      </div>
      <div>
        <Reveal show={failed.length === 0}>
          <p className="text-sm text-muted-foreground">
            ไม่มีอีเมลที่ต้องส่งใหม่
          </p>
        </Reveal>
        <Reveal show={failedCount > failed.length}>
          <p className="pb-4 text-sm text-muted-foreground">
            แสดง {failed.length.toLocaleString("th-TH")} ฉบับที่เก่าที่สุด
          </p>
        </Reveal>
        <Reveal show={failed.length > 0}>
          <ul className="border-t">
            <AnimatePresence initial={false}>
              {failed.map((email) => (
                <motion.li
                  key={email.id}
                  className="overflow-clip"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1, transition: resize }}
                  exit={{ height: 0, opacity: 0, transition: exit }}
                >
                  <FailedRow
                    email={email}
                    error={
                      failure?.id === email.id ? failure.message : undefined
                    }
                    isPending={pendingId === email.id}
                    isDisabled={pendingId !== null}
                    onRetry={() => void retry(email)}
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

function FailedRow({
  email,
  error,
  isPending,
  isDisabled,
  onRetry,
}: {
  email: FailedEmail;
  error?: string;
  isPending: boolean;
  isDisabled: boolean;
  onRetry: () => void;
}) {
  return (
    // เว้นขอบข้างให้เส้น focus ของปุ่มไม่โดนตัด
    <div className="border-b px-1 py-4 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 basis-56 wrap-anywhere">
          <p className="font-medium">{email.user.email}</p>
          <p>{typeLabels[email.type]}</p>
          <p className="text-muted-foreground">
            ลองแล้ว {email.attempts} ครั้ง สร้างเมื่อ{" "}
            {formatTime(email.createdAt)}
          </p>
          <p className="text-muted-foreground">
            สาเหตุ: {email.lastError ?? "ไม่ทราบ"}
          </p>
        </div>
        <PendingButton
          variant="outline"
          isPending={isPending}
          disabled={isDisabled}
          pendingText="กำลังส่งเข้าคิว"
          aria-label={`ส่งใหม่ถึง ${email.user.email}`}
          onClick={onRetry}
        >
          ส่งใหม่
        </PendingButton>
      </div>
      <Reveal show={!!error}>
        <p role="alert" className="pt-2 text-destructive">
          {error}
        </p>
      </Reveal>
    </div>
  );
}
