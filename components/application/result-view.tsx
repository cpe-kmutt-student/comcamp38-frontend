"use client";

import Link from "next/link";
import { LoadState } from "@/components/application/load-state";
import { Swap } from "@/components/motion/swap";
import type { Application, ApplicationResult } from "@/lib/application-api";
import { useApplicationData } from "@/lib/application-data";
import { formatThaiTime, getLock } from "@/lib/period";

type View = ApplicationResult | "notAnnounced" | "notSubmitted";

const TEXT: Record<View, { title: string; body: string }> = {
  notAnnounced: {
    title: "ยังไม่ประกาศผล",
    body: "เมื่อประกาศแล้ว ผลของน้องจะขึ้นที่หน้านี้",
  },
  notSubmitted: {
    title: "น้องไม่ได้ส่งใบสมัคร",
    body: "ปิดรับสมัครแล้วและใบสมัครยังไม่ถูกส่ง จึงไม่มีผลการคัดเลือก",
  },
  pending: {
    title: "ผลของน้องยังไม่พร้อม",
    body: "ประกาศผลแล้ว แต่ผลของน้องยังไม่ขึ้นในระบบ ถามพี่ทีมงานได้เลย",
  },
  passed: {
    title: "ยินดีด้วย น้องผ่านการคัดเลือก",
    body: "พี่ๆ ดีใจกับน้องด้วย ขอบคุณที่ตั้งใจทำใบสมัคร",
  },
  reserved: {
    title: "น้องอยู่ในรายชื่อสำรอง",
    body: "ขอบคุณที่ตั้งใจสมัคร หากมีที่ว่าง ทีมงานจะพิจารณาจากรายชื่อสำรอง",
  },
  failed: {
    title: "ครั้งนี้น้องยังไม่ผ่านการคัดเลือก",
    body: "ขอบคุณที่สนใจและตั้งใจทำใบสมัคร ผลครั้งนี้ไม่ได้ตัดสินความสามารถทั้งหมดของน้อง",
  },
};

function getView(application: Application): View {
  if (application.result) return application.result;
  return getLock(application) === "closed" ? "notSubmitted" : "notAnnounced";
}

export function ResultView() {
  const { data, error, retry, enterClass } = useApplicationData();
  if (!data) return <LoadState error={error} retry={retry} />;

  const view = getView(data.application);
  const { announceAt } = data.application.period;

  return (
    // role="status" อยู่นอก Swap ให้โปรแกรมอ่านจอเห็นข้อความเปลี่ยน
    <div role="status" className={enterClass}>
      <Swap id={view}>
        <div className="space-y-2">
          <h2 className="text-lg font-semibold">{TEXT[view].title}</h2>
          <p>{TEXT[view].body}</p>
          {view === "notAnnounced" && announceAt && (
            <p className="tabular-nums">
              ประกาศผล {formatThaiTime(announceAt)}
            </p>
          )}
          {view === "pending" && (
            <Link
              href="/application/help"
              className="link-slide inline-block underline underline-offset-4"
            >
              ถามพี่ทีมงาน
            </Link>
          )}
        </div>
      </Swap>
    </div>
  );
}
