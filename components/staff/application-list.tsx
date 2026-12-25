"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import type { FormEvent } from "react";
import { LoadState } from "@/components/application/load-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { errorMessage } from "@/lib/application-api";
import {
  formatTime,
  reviewLabels,
  staffApi,
  type ApplicationFilters,
  type ApplicationRow,
} from "@/lib/staff-api";
import { useStaffFilters } from "@/lib/staff-filters";
import { cn } from "@/lib/utils";
import { ReviewBadge } from "./review-badge";

export function ApplicationList() {
  const [filters, setFilters] = useStaffFilters();
  const { data, error, refetch, isPlaceholderData } = useQuery({
    queryKey: ["staff", "applications", filters],
    queryFn: () => staffApi.applications(filters),
    placeholderData: keepPreviousData,
  });

  // เปลี่ยนตัวกรองแล้วเริ่มหน้าแรกใหม่เสมอ
  const filter = (changes: Partial<ApplicationFilters>) =>
    setFilters((current) => ({ ...current, page: 1, ...changes }));

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const search = String(new FormData(event.currentTarget).get("search"));
    filter({ search: search.trim() });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <form
          role="search"
          onSubmit={handleSearch}
          className="flex min-w-64 flex-1 items-end gap-2"
        >
          <div className="flex-1 space-y-2">
            <Label htmlFor="search">ค้นหา</Label>
            <Input
              id="search"
              name="search"
              type="search"
              maxLength={100}
              autoComplete="off"
              defaultValue={filters.search}
              placeholder="ชื่อ โรงเรียน เบอร์ หรืออีเมล"
            />
          </div>
          <Button type="submit" variant="outline">
            ค้นหา
          </Button>
        </form>
        <div className="space-y-2">
          <Label htmlFor="status">การส่ง</Label>
          <NativeSelect
            id="status"
            value={filters.status}
            onChange={(event) =>
              filter({
                status: event.target.value as ApplicationFilters["status"],
              })
            }
          >
            <NativeSelectOption value="">ทั้งหมด</NativeSelectOption>
            <NativeSelectOption value="submitted">ส่งแล้ว</NativeSelectOption>
            <NativeSelectOption value="draft">กำลังกรอก</NativeSelectOption>
          </NativeSelect>
        </div>
        <div className="space-y-2">
          <Label htmlFor="review">ผลตรวจ</Label>
          <NativeSelect
            id="review"
            value={filters.reviewStatus}
            onChange={(event) =>
              filter({
                reviewStatus: event.target
                  .value as ApplicationFilters["reviewStatus"],
              })
            }
          >
            <NativeSelectOption value="">ทั้งหมด</NativeSelectOption>
            {Object.entries(reviewLabels).map(([value, label]) => (
              <NativeSelectOption key={value} value={value}>
                {label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>

      {error || !data ? (
        <LoadState
          error={error ? errorMessage(error) : undefined}
          retry={() => void refetch()}
        />
      ) : (
        <div
          aria-busy={isPlaceholderData}
          className={cn(
            "enter space-y-4 transition-opacity duration-200",
            isPlaceholderData && "opacity-60",
          )}
        >
          <p role="status" className="text-sm text-muted-foreground">
            พบ {data.total.toLocaleString("th-TH")} ใบ
          </p>
          {data.items.length > 0 && (
            <ul className="divide-y overflow-hidden rounded-lg border">
              {data.items.map((item) => (
                <Row key={item.id} item={item} />
              ))}
            </ul>
          )}
          <Pages
            page={filters.page}
            pageCount={Math.max(1, Math.ceil(data.total / data.pageSize))}
            onChange={(page) => filter({ page })}
          />
        </div>
      )}
    </div>
  );
}

function Row({ item }: { item: ApplicationRow }) {
  const { info } = item;
  const name = [info?.firstNameTh, info?.lastNameTh].filter(Boolean).join(" ");
  return (
    <li>
      <Link
        href={`/staff/applications/detail?id=${item.id}`}
        className="grid gap-x-4 gap-y-1 p-4 text-sm transition-colors duration-200 ease-move outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,1.2fr)_7rem] sm:items-center"
      >
        <span className="min-w-0">
          <span className="block truncate font-medium">
            {name || "ยังไม่กรอกชื่อ"}
            {info?.nickname && ` (${info.nickname})`}
          </span>
          <span className="block truncate text-muted-foreground">
            {item.user.email}
          </span>
        </span>
        <span className="min-w-0">
          <span className="block truncate">{info?.school || "-"}</span>
          <span className="block text-muted-foreground">
            {info?.grade || "-"}
          </span>
        </span>
        <span className="text-muted-foreground tabular-nums">
          {item.status === "submitted"
            ? formatTime(item.submittedAt)
            : "กำลังกรอก"}
        </span>
        <span className="sm:text-right">
          {item.status === "submitted" && (
            <ReviewBadge status={item.reviewStatus} />
          )}
        </span>
      </Link>
    </li>
  );
}

function Pages({
  page,
  pageCount,
  onChange,
}: {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}) {
  if (pageCount === 1 && page === 1) return null;
  return (
    <nav aria-label="เปลี่ยนหน้า" className="flex items-center gap-4 text-sm">
      <Button
        variant="outline"
        disabled={page <= 1}
        focusableWhenDisabled
        onClick={() => onChange(Math.min(page - 1, pageCount))}
      >
        ก่อนหน้า
      </Button>
      <span className="tabular-nums">
        หน้า {page} จาก {pageCount}
      </span>
      <Button
        variant="outline"
        disabled={page >= pageCount}
        focusableWhenDisabled
        onClick={() => onChange(page + 1)}
      >
        ถัดไป
      </Button>
    </nav>
  );
}
