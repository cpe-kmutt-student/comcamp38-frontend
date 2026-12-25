"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LoadState } from "@/components/application/load-state";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { errorMessage, type QuestionSection } from "@/lib/application-api";
import { sectionLabels, staffApi } from "@/lib/staff-api";
import { useAuth } from "@/lib/use-auth";
import { cn } from "@/lib/utils";
import { Pager } from "./pager";

// อยู่ใน URL เพื่อให้กลับจากหน้าให้คะแนนมาที่ฝ่ายและหน้าเดิม
export function useGradingParams() {
  const params = useSearchParams();
  const { user } = useAuth();
  const page = Number(params.get("page"));
  // ชื่อฝ่ายตรงกับชื่อ role มีแค่ admin ที่เลือกได้
  const wanted = user?.role === "admin" ? params.get("section") : user?.role;
  const section: QuestionSection = wanted === "academic" ? "academic" : "regis";
  return {
    id: params.get("id"),
    isAdmin: user?.role === "admin",
    section,
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

export const gradingHref = (section: QuestionSection, page: number) =>
  `/staff/grading?section=${section}&page=${page}`;

export const shortId = (id: string) => id.slice(0, 8);

export function GradingList() {
  const { section, page, isAdmin } = useGradingParams();
  const { data, error, refetch, isPlaceholderData } = useQuery({
    queryKey: ["staff", "grading", "list", section, page],
    queryFn: () => staffApi.gradingList(section, page),
    placeholderData: keepPreviousData,
  });

  const show = (section: QuestionSection, page: number) =>
    window.history.replaceState(null, "", gradingHref(section, page));

  return (
    <div className="space-y-6">
      {isAdmin ? (
        <div className="space-y-2">
          <Label htmlFor="section">ส่วนที่ตรวจ</Label>
          <NativeSelect
            id="section"
            value={section}
            onChange={(event) =>
              show(event.target.value as QuestionSection, 1)
            }
          >
            {Object.entries(sectionLabels).map(([value, label]) => (
              <NativeSelectOption key={value} value={value}>
                {label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      ) : (
        <h2 className="text-lg font-medium">{sectionLabels[section]}</h2>
      )}

      {!data ? (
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
            ส่งแล้ว {data.total.toLocaleString("th-TH")} ใบ{" "}
            {data.questions > 0
              ? `ใบละ ${data.questions} ข้อ`
              : "แต่ยังไม่มีคำถามในส่วนนี้"}
          </p>
          {data.items.length > 0 && (
            <ul className="divide-y overflow-hidden rounded-lg border">
              {data.items.map(({ applicationId, graded, gradedByMe }) => (
                <li key={applicationId}>
                  <Link
                    href={`/staff/grading/detail?section=${section}&id=${applicationId}&page=${page}`}
                    className="flex flex-wrap items-center gap-x-6 gap-y-1 p-4 text-sm tabular-nums transition-colors duration-200 ease-move outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  >
                    <span className="w-full font-medium sm:w-auto sm:flex-1">
                      ใบ {shortId(applicationId)}
                    </span>
                    <span className="text-muted-foreground">
                      มีคะแนนแล้ว {graded}/{data.questions} ข้อ
                    </span>
                    <span
                      className={cn(
                        gradedByMe >= data.questions && "text-muted-foreground",
                      )}
                    >
                      ฉันตรวจแล้ว {gradedByMe}/{data.questions} ข้อ
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Pager
            page={page}
            total={data.total}
            pageSize={data.pageSize}
            onChange={(page) => show(section, page)}
          />
        </div>
      )}
    </div>
  );
}
