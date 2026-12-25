"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { LoadState } from "@/components/application/load-state";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/application-api";
import {
  staffApi,
  type HelpStatus,
  type StaffHelpRequest,
} from "@/lib/staff-api";
import { cn } from "@/lib/utils";
import { AnsweredItem, OpenItem } from "./help-item";
import { Pager } from "./pager";

type Drafts = {
  drafts: Record<string, string>;
  onDraft: (id: string, text: string) => void;
};

const tabs: { value: HelpStatus; label: string }[] = [
  { value: "open", label: "รอตอบ" },
  { value: "answered", label: "ตอบแล้ว" },
];

export function HelpView() {
  const [status, setStatus] = useState<HelpStatus>("open");
  // เก็บไว้ตรงนี้ สลับแท็บหรือเปลี่ยนหน้าแล้วคำตอบที่พิมพ์ค้างยังอยู่
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <div role="group" aria-label="เลือกสถานะ" className="flex gap-2">
        {tabs.map(({ value, label }) => (
          <Button
            key={value}
            variant={status === value ? "default" : "outline"}
            aria-pressed={status === value}
            onClick={() => setStatus(value)}
          >
            {label}
          </Button>
        ))}
      </div>
      <HelpList
        key={status}
        status={status}
        drafts={drafts}
        onDraft={(id, text) =>
          setDrafts((current) => ({ ...current, [id]: text }))
        }
      />
    </div>
  );
}

function HelpList({ status, ...drafts }: { status: HelpStatus } & Drafts) {
  const [page, setPage] = useState(1);
  const { data, error, refetch, isPlaceholderData } = useQuery({
    // หน้าแรกของ open ใช้ข้อมูลชุดเดียวกับตัวเลขบนเมนู
    queryKey: ["staff", "help", status, page],
    queryFn: () => staffApi.helpRequests(status, page),
    placeholderData: keepPreviousData,
  });

  // เช็ก data ก่อน error ถ้าโหลดเบื้องหลังพลาด ช่องที่กำลังพิมพ์จะได้ไม่หาย
  if (!data) {
    return (
      <LoadState
        error={error ? errorMessage(error) : undefined}
        retry={() => void refetch()}
      />
    );
  }
  return (
    <div
      aria-busy={isPlaceholderData}
      className={cn(
        "enter space-y-4 transition-opacity duration-200",
        isPlaceholderData && "opacity-60",
      )}
    >
      <p role="status" className="text-sm text-muted-foreground">
        {status === "open" ? "รอตอบ" : "ตอบแล้ว"}{" "}
        {data.total.toLocaleString("th-TH")} เรื่อง
      </p>
      {status === "open" ? (
        <OpenItems
          key={data.page}
          items={data.items}
          isFirstPage={data.page === 1}
          {...drafts}
        />
      ) : (
        data.items.length > 0 && (
          <ul className="divide-y rounded-lg border">
            {data.items.map((item) => (
              <AnsweredItem key={item.id} request={item} />
            ))}
          </ul>
        )
      )}
      <Pager
        page={page}
        total={data.total}
        pageSize={data.pageSize}
        onChange={setPage}
      />
    </div>
  );
}

// เรื่องที่ขึ้นมาแล้วอยู่ที่เดิมจนกว่าจะเปลี่ยนหน้า แม้โหลดใหม่แล้วไม่อยู่ในรายการ
// ไม่งั้นช่องที่กำลังพิมพ์อาจหายหรือเลื่อนหนี
function OpenItems({
  items,
  isFirstPage,
  drafts,
  onDraft,
}: { items: StaffHelpRequest[]; isFirstPage: boolean } & Drafts) {
  const [latest, setLatest] = useState(items);
  const [rows, setRows] = useState(items);
  if (items !== latest) {
    const fresh = new Map(items.map((item) => [item.id, item]));
    const known = new Set(rows.map((row) => row.id));
    setLatest(items);
    setRows([
      ...rows.map((row) => fresh.get(row.id) ?? row),
      ...items.filter((item) => !known.has(item.id)),
    ]);
  }

  if (rows.length === 0) return null;
  return (
    <ul className="divide-y rounded-lg border">
      {rows.map((request) => (
        <OpenItem
          key={request.id}
          request={request}
          // หน้าอื่นบอกไม่ได้ เพราะเรื่องอาจแค่เลื่อนไปหน้าก่อน
          isGone={
            isFirstPage && !items.some((item) => item.id === request.id)
          }
          draft={drafts[request.id] ?? ""}
          onDraft={(text) => onDraft(request.id, text)}
        />
      ))}
    </ul>
  );
}
