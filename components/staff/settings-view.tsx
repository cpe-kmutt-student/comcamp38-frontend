"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useIsPresent } from "motion/react";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { FormField } from "@/components/application/form-field";
import { LoadState } from "@/components/application/load-state";
import { useSave } from "@/components/application/save-bar";
import { PendingButton } from "@/components/motion/pending-button";
import { Reveal } from "@/components/motion/reveal";
import { StatusLine } from "@/components/motion/status-line";
import { Swap } from "@/components/motion/swap";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { errorMessage } from "@/lib/application-api";
import { formatThaiTime } from "@/lib/period";
import { staffApi, type CampSettings } from "@/lib/staff-api";
import {
  checkOrder,
  dateKeys,
  getEffects,
  toInputValue,
  toIso,
  type DateErrors,
  type DateKey,
  type Dates,
} from "./settings-dates";

const queryKey = ["staff", "settings"];

const fields: Record<DateKey, { label: string; empty: string }> = {
  openAt: { label: "เปิดรับสมัคร", empty: "ว่าง = เปิดรับได้เลย" },
  closeAt: { label: "ปิดรับสมัคร", empty: "ว่าง = ไม่มีวันปิดรับ" },
  announceAt: { label: "ประกาศผล", empty: "ว่าง = ยังไม่ประกาศผล" },
};

type Drafts = Partial<Record<DateKey, string>>;
type Confirm = { dates: Dates; closes: boolean; announces: boolean };

export function SettingsView() {
  const { data, error, refetch } = useQuery({
    queryKey,
    queryFn: staffApi.settings,
    refetchInterval: 60_000, // ถึงเวลาเปิดหรือปิดแล้วสถานะจะเปลี่ยนเอง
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
    <div className="enter max-w-xl">
      <dl className="divide-y">
        <Line label="รับสมัครตอนนี้">
          {data.isOpen ? "เปิดรับอยู่" : "ไม่ได้เปิดรับ"}
        </Line>
        <Line label="ผลคัดเลือก">
          {data.isAnnounced ? "ประกาศแล้ว" : "ยังไม่ประกาศ"}
        </Line>
      </dl>
      <Reveal show={data.withoutResult > 0}>
        <p className="pt-4 text-sm text-destructive">
          ส่งใบสมัครแล้วแต่ยังไม่ตั้งผล{" "}
          {data.withoutResult.toLocaleString("th-TH")} ใบ
          ควรตั้งผลให้ครบก่อนประกาศ
        </p>
      </Reveal>
      <DatesForm settings={data} />
    </div>
  );
}

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

function DatesForm({ settings }: { settings: CampSettings }) {
  const client = useQueryClient();
  const formRef = useRef<HTMLFormElement>(null);
  // เก็บเฉพาะช่องที่แก้ ช่องอื่นแสดงค่าล่าสุดจากระบบ
  const [drafts, setDrafts] = useState<Drafts>({});
  const latest = useRef(drafts);
  const [errors, setErrors] = useState<DateErrors>({});
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const { isSaving, status, save, clearStatus, showInvalid } = useSave();
  const shouldMoveFocus = useRef(false);
  const target = useRef<HTMLElement>(null);
  const setTarget = (element: HTMLElement | null) => {
    target.current = element;
  };

  const valueOf = (key: DateKey) => drafts[key] ?? toInputValue(settings[key]);

  const getInput = (key: DateKey) =>
    formRef.current?.elements.namedItem(key) as HTMLInputElement;

  function updateDrafts(next: Drafts) {
    latest.current = next;
    setDrafts(next);
  }

  // แก้วันระหว่างถามยืนยัน ต้องกดบันทึกใหม่ เพราะผลอาจไม่เหมือนเดิม
  function change(key: DateKey, value: string) {
    updateDrafts({ ...latest.current, [key]: value });
    setErrors({});
    setConfirm(null);
    shouldMoveFocus.current = false;
    clearStatus();
  }

  function clear(key: DateKey) {
    const input = getInput(key);
    // กรอกค้างไว้ไม่ครบ value เป็นว่างอยู่แล้ว React จึงไม่ล้างช่องให้
    input.value = "";
    change(key, "");
    input.focus();
  }

  function showConfirm(next: Confirm | null) {
    shouldMoveFocus.current = true;
    setConfirm(next);
    clearStatus();
  }

  function showErrors(next: DateErrors) {
    setErrors(next);
    setConfirm(null);
    showInvalid();
    const first = dateKeys.find((key) => next[key]);
    if (first) getInput(first).focus();
  }

  function saveDates(dates: Dates, isConfirmed: boolean) {
    void save(async () => {
      const sent = latest.current;
      const saved = await staffApi.saveSettings(dates);
      await client.cancelQueries({ queryKey });
      client.setQueryData(queryKey, saved);
      // ช่องที่แก้ต่อระหว่างบันทึกยังอยู่ ช่องที่บันทึกแล้วกลับไปใช้ค่าจากระบบ
      const rest = Object.fromEntries(
        Object.entries(latest.current).filter(
          ([key, value]) => value !== sent[key as DateKey],
        ),
      );
      const isUnchanged = latest.current === sent;
      updateDrafts(rest);
      if (isConfirmed && isUnchanged) {
        shouldMoveFocus.current = true;
        setConfirm(null);
      }
      return Object.keys(rest).length === 0;
    });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isSaving) return;
    const nextErrors: DateErrors = {};
    const dates: Dates = { openAt: null, closeAt: null, announceAt: null };
    for (const key of dateKeys) {
      const value = valueOf(key);
      // ช่องที่ไม่ได้แก้ส่งค่าเดิม วินาทีที่ช่องกรอกไม่แสดงจะได้ไม่หาย
      const iso =
        value === toInputValue(settings[key]) ? settings[key] : toIso(value);
      if (getInput(key).validity.badInput) {
        // กรอกไม่ครบ browser ส่งมาเป็นค่าว่าง ถ้าไม่ดักจะไปล้างค่าเดิม
        nextErrors[key] = "เลือกวันและเวลาให้ครบ หรือกดล้าง";
      } else if (iso === undefined) {
        nextErrors[key] = "ปีไม่ถูกต้อง ใส่เป็น ค.ศ. เช่น 2027";
      } else {
        dates[key] = iso;
      }
    }
    if (Object.keys(nextErrors).length > 0) return showErrors(nextErrors);
    const orderErrors = checkOrder(dates);
    if (Object.keys(orderErrors).length > 0) return showErrors(orderErrors);

    setErrors({});
    const effects = getEffects(settings, dates);
    if (effects.closes || effects.announces) {
      return showConfirm({ dates, ...effects });
    }
    saveDates(dates, false);
  }

  function moveFocus() {
    if (!shouldMoveFocus.current) return;
    shouldMoveFocus.current = false;
    target.current?.focus();
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      className="space-y-4 pt-8"
    >
      <p className="text-sm text-muted-foreground">
        ทุกช่องเป็นเวลาไทย ไม่ว่าเครื่องนี้จะตั้งโซนเวลาไหน
      </p>
      {dateKeys.map((key) => {
        const { label, empty } = fields[key];
        const value = valueOf(key);
        const iso = toIso(value);
        const error = errors[key];
        return (
          <FormField key={key} id={key} label={label} error={error}>
            <div className="flex gap-2">
              <Input
                id={key}
                name={key}
                type="datetime-local"
                autoComplete="off"
                value={value}
                aria-invalid={!!error}
                aria-describedby={
                  error ? `${key}-hint ${key}-error` : `${key}-hint`
                }
                onChange={(event) => change(key, event.target.value)}
              />
              <Button
                variant="outline"
                aria-label={`ล้างเวลา${label}`}
                onClick={() => clear(key)}
              >
                ล้าง
              </Button>
            </div>
            <p
              id={`${key}-hint`}
              className="min-h-5 text-sm text-muted-foreground"
            >
              {iso ? formatThaiTime(iso) : iso === null && empty}
            </p>
          </FormField>
        );
      })}

      <Swap id={confirm ? "confirm" : "edit"} onEntered={moveFocus}>
        <LeavingGuard>
          {confirm ? (
            <div className="space-y-4">
              <h2
                ref={setTarget}
                tabIndex={-1}
                className="font-medium outline-none"
              >
                บันทึกแล้วมีผลทันที
              </h2>
              <ul className="list-disc space-y-1 pl-5 text-sm">
                {confirm.closes && (
                  <li>ปิดรับสมัครทันที น้องที่ยังไม่ส่งจะแก้หรือส่งไม่ได้</li>
                )}
                {confirm.announces && (
                  <li>
                    น้องเห็นผลคัดเลือกทันที
                    {settings.withoutResult > 0 &&
                      ` แต่ยังไม่ตั้งผล ${settings.withoutResult.toLocaleString("th-TH")} ใบ`}
                  </li>
                )}
              </ul>
              <div className="flex flex-wrap gap-2">
                <PendingButton
                  size="lg"
                  isPending={isSaving}
                  pendingText="กำลังบันทึก"
                  onClick={() => saveDates(confirm.dates, true)}
                >
                  ยืนยันบันทึก
                </PendingButton>
                <Button
                  size="lg"
                  variant="outline"
                  disabled={isSaving}
                  onClick={() => showConfirm(null)}
                >
                  ย้อนกลับ
                </Button>
              </div>
            </div>
          ) : (
            <PendingButton
              ref={setTarget}
              type="submit"
              size="lg"
              isPending={isSaving}
              pendingText="กำลังบันทึก"
            >
              บันทึก
            </PendingButton>
          )}
        </LeavingGuard>
      </Swap>
      <StatusLine {...status} />
    </form>
  );
}

// ระหว่างจางออกยังกดได้ ต้องปิดไว้ ไม่ให้ยืนยันค่าที่เพิ่งยกเลิก
function LeavingGuard({ children }: { children: ReactNode }) {
  return <div inert={!useIsPresent()}>{children}</div>;
}
