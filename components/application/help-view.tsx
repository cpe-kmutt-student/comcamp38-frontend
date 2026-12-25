"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type FormEvent } from "react";
import { FormField } from "@/components/application/form-field";
import { LoadState } from "@/components/application/load-state";
import { PendingButton } from "@/components/motion/pending-button";
import { StatusLine } from "@/components/motion/status-line";
import { Swap } from "@/components/motion/swap";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/application-api";
import { helpApi, MAX_HELP_LENGTH, type HelpRequest } from "@/lib/help-api";
import { formatThaiTime } from "@/lib/period";
import { cn } from "@/lib/utils";

const queryKey = ["help-requests"];

export function HelpView() {
  const client = useQueryClient();
  const { data, error, refetch } = useQuery({
    queryKey,
    queryFn: helpApi.list,
  });
  const [wasReady] = useState(!!data);

  async function showRequests(requests: HelpRequest[]) {
    // ทิ้งรายการที่โหลดค้างอยู่ ไม่ให้ของเก่ามาทับ
    await client.cancelQueries({ queryKey });
    client.setQueryData(queryKey, requests);
  }

  async function send(message: string) {
    try {
      await showRequests(await helpApi.send(message));
    } catch (cause) {
      // อาจส่งถึงแล้วแต่คำตอบมาไม่ถึง ดูก่อนว่ามีเรื่องนี้เพิ่มมาหรือยัง น้องจะได้ไม่ส่งซ้ำ
      const latest = await helpApi.list().catch(() => null);
      if (latest) await showRequests(latest);
      const isSent =
        data &&
        latest?.some(
          (item) =>
            item.message === message && !data.some(({ id }) => id === item.id),
        );
      if (!isSent) throw cause;
    }
  }

  return (
    <>
      <HelpForm send={send} />
      <section aria-labelledby="help-list" className="space-y-4">
        <h2 id="help-list" className="text-lg font-medium">
          คำถามของน้อง
        </h2>
        {data ? (
          <div className={wasReady ? undefined : "enter"}>
            <HelpList requests={data} />
          </div>
        ) : (
          <LoadState
            error={error ? errorMessage(error) : undefined}
            retry={() => void refetch()}
          />
        )}
      </section>
    </>
  );
}

function HelpForm({ send }: { send: (message: string) => Promise<void> }) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const [status, setStatus] = useState("");
  const [isSending, setIsSending] = useState(false);
  const isBusy = useRef(false); // กันกดรัวก่อนปุ่มจะปิด
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { length } = text.trim();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isBusy.current) return;
    setStatus("");
    if (length === 0 || length > MAX_HELP_LENGTH) {
      setError(
        length === 0
          ? "พิมพ์คำถามก่อนส่ง"
          : `พิมพ์ได้ไม่เกิน ${MAX_HELP_LENGTH} ตัวอักษร`,
      );
      inputRef.current?.focus();
      return;
    }
    isBusy.current = true;
    setIsSending(true);
    setError(undefined);
    try {
      await send(text.trim());
      setText("");
      setStatus("ส่งแล้ว พี่ตอบเมื่อไหร่ คำตอบจะขึ้นที่หน้านี้");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      isBusy.current = false;
      setIsSending(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <FormField id="help-message" label="อยากถามอะไร" error={error}>
          <p id="help-message-hint" className="text-sm text-muted-foreground">
            อย่าพิมพ์เลขบัตรประชาชนลงในช่องนี้
          </p>
          <Textarea
            ref={inputRef}
            id="help-message"
            // สูงคงที่ ของข้างล่างจะได้ไม่ขยับตอนพิมพ์
            className="field-sizing-fixed h-36"
            value={text}
            readOnly={isSending}
            aria-required
            aria-invalid={!!error}
            aria-describedby={`help-message-hint help-message-count${error ? " help-message-error" : ""}`}
            onChange={(event) => {
              setText(event.target.value);
              setError(undefined);
              setStatus("");
            }}
          />
        </FormField>
        <p
          id="help-message-count"
          className={cn(
            "text-right text-sm text-muted-foreground tabular-nums transition-colors duration-200 ease-move",
            length > MAX_HELP_LENGTH && "text-destructive",
          )}
        >
          {length}/{MAX_HELP_LENGTH} ตัวอักษร
        </p>
      </div>
      <PendingButton
        type="submit"
        size="lg"
        isPending={isSending}
        pendingText="กำลังส่ง"
      >
        ส่งคำถาม
      </PendingButton>
      <StatusLine message={status} />
    </form>
  );
}

function HelpList({ requests }: { requests: HelpRequest[] }) {
  return (
    // มีเรื่องใหม่หรือได้คำตอบแล้ว ให้ทั้งรายการค่อยๆ เปลี่ยน
    <Swap id={requests.map(({ id, status }) => `${id}:${status}`).join()}>
      {requests.length === 0 ? (
        <p className="text-muted-foreground">ยังไม่มีคำถาม</p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {requests.map((item) => (
            <li key={item.id} className="space-y-3 p-4">
              <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm">
                <span className="font-medium">
                  {item.status === "answered" ? "ตอบแล้ว" : "รอพี่ตอบ"}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {formatThaiTime(item.createdAt)}
                </span>
              </div>
              <p className="wrap-anywhere whitespace-pre-wrap">
                {item.message}
              </p>
              {item.reply && (
                <div className="space-y-1 border-l-2 pl-4">
                  <p className="text-sm text-muted-foreground tabular-nums">
                    พี่ทีมงานตอบ
                    {item.repliedAt && ` ${formatThaiTime(item.repliedAt)}`}
                  </p>
                  <p className="wrap-anywhere whitespace-pre-wrap">
                    {item.reply}
                  </p>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Swap>
  );
}
