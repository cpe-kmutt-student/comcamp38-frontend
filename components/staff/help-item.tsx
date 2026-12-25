"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { PendingButton } from "@/components/motion/pending-button";
import { StatusLine } from "@/components/motion/status-line";
import { Swap } from "@/components/motion/swap";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/application-api";
import {
  formatTime,
  staffApi,
  type StaffHelpRequest,
} from "@/lib/staff-api";

export function OpenItem({
  request,
  isGone,
  draft,
  onDraft,
}: {
  request: StaffHelpRequest;
  isGone: boolean; // ไม่อยู่ในรายการรอตอบแล้ว
  draft: string;
  onDraft: (text: string) => void;
}) {
  const client = useQueryClient();
  const isBusy = useRef(false);
  const sentRef = useRef<HTMLParagraphElement>(null);
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState("");
  const fieldId = `reply-${request.id}`;
  const isClosed = isGone && !isSending;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isBusy.current || isClosed) return;
    const message = draft.trim();
    if (!message) {
      setError("พิมพ์คำตอบก่อนส่ง");
      document.getElementById(fieldId)?.focus();
      return;
    }
    isBusy.current = true;
    setIsSending(true);
    setError("");
    try {
      await staffApi.replyHelp(request.id, message);
      setSent(message);
      onDraft("");
    } catch (error) {
      isBusy.current = false; // ส่งสำเร็จแล้วไม่ปลด จะได้กดซ้ำไม่ได้
      setError(errorMessage(error));
    } finally {
      setIsSending(false);
      // ส่งไม่สำเร็จก็โหลดใหม่ เผื่อมีคนอื่นตอบไปแล้ว
      void client.invalidateQueries({ queryKey: ["staff", "help"] });
    }
  }

  return (
    <li className="space-y-4 p-4">
      <Asker request={request} />
      <Swap
        id={sent === null ? "form" : "sent"}
        onEntered={() => {
          // ปุ่มส่งหายไปแล้ว ถ้ายังไม่ได้ไปทำอย่างอื่นให้ focus มาที่ผล
          if (document.activeElement === document.body) {
            sentRef.current?.focus({ preventScroll: true });
          }
        }}
      >
        {sent === null ? (
          <form onSubmit={handleSubmit} className="space-y-2">
            <Label htmlFor={fieldId}>คำตอบ</Label>
            <Textarea
              id={fieldId}
              className="field-sizing-fixed h-28"
              maxLength={1000}
              value={draft}
              // ระหว่างส่งแก้ไม่ได้ เพราะส่งแล้วแก้คำตอบไม่ได้
              readOnly={isSending || isClosed}
              aria-invalid={!!error && !draft.trim()}
              aria-describedby={`${fieldId}-status ${fieldId}-hint`}
              onChange={(event) => {
                onDraft(event.target.value);
                setError("");
              }}
            />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <PendingButton
                type="submit"
                isPending={isSending}
                pendingText="กำลังส่ง"
                disabled={isClosed}
              >
                ส่งคำตอบ
              </PendingButton>
              <p
                id={`${fieldId}-hint`}
                className="text-sm text-muted-foreground"
              >
                ส่งแล้วแก้ไม่ได้
              </p>
            </div>
            <StatusLine
              id={`${fieldId}-status`}
              message={
                isClosed
                  ? "เรื่องนี้ไม่ได้รอตอบแล้ว ดูคำตอบได้ที่แท็บตอบแล้ว"
                  : error
              }
              isError
            />
          </form>
        ) : (
          <div className="space-y-2">
            <p
              ref={sentRef}
              tabIndex={-1}
              role="status"
              className="text-sm font-medium outline-none"
            >
              ส่งคำตอบแล้ว
            </p>
            <p className="wrap-anywhere whitespace-pre-wrap">{sent}</p>
          </div>
        )}
      </Swap>
    </li>
  );
}

export function AnsweredItem({ request }: { request: StaffHelpRequest }) {
  return (
    <li className="space-y-4 p-4">
      <Asker request={request} />
      <div className="space-y-1 border-t pt-4">
        <p className="text-sm text-muted-foreground">
          ตอบโดย {request.repliedBy?.name ?? "บัญชีที่ถูกลบ"}{" "}
          {formatTime(request.repliedAt)}
        </p>
        <p className="wrap-anywhere whitespace-pre-wrap">{request.reply}</p>
      </div>
    </li>
  );
}

function Asker({ request }: { request: StaffHelpRequest }) {
  const { user } = request;
  const info = user.application?.info;
  const name = info?.nickname || user.name;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
        <h2 className="font-medium wrap-anywhere">{name}</h2>
        <p className="text-muted-foreground">
          ถามเมื่อ {formatTime(request.createdAt)}
        </p>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span className="wrap-anywhere">{user.email}</span>
        {info?.phone && <span>{info.phone}</span>}
        {user.application && (
          <Link
            href={`/staff/applications/detail?id=${user.application.id}`}
            aria-label={`ดูใบสมัครของ ${name}`}
            className="link-slide underline underline-offset-4"
          >
            ดูใบสมัคร
          </Link>
        )}
      </div>
      <p className="wrap-anywhere whitespace-pre-wrap">{request.message}</p>
    </div>
  );
}
