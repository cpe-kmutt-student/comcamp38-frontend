"use client";

import { useQuery } from "@tanstack/react-query";
import { LoadState } from "@/components/application/load-state";
import { errorMessage } from "@/lib/application-api";
import { reviewLabels, staffApi } from "@/lib/staff-api";

export function StatsView() {
  const { data, error, refetch } = useQuery({
    queryKey: ["staff", "stats"],
    queryFn: staffApi.stats,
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
    <div className="enter grid items-start gap-8 md:grid-cols-3">
      <Numbers
        title="ผู้สมัคร"
        rows={[
          ["บัญชีผู้สมัคร", data.users],
          ["กำลังกรอก", data.draft],
          ["ส่งแล้ว", data.submitted],
        ]}
      />
      <Numbers
        title="ผลตรวจข้อมูล"
        rows={[
          [reviewLabels.pending, data.review.pending],
          [reviewLabels.approved, data.review.approved],
          [reviewLabels.needs_fix, data.review.needs_fix],
        ]}
      />
      <Numbers
        title="ใบที่ส่งแล้ว แยกตามชั้น"
        rows={data.submittedByGrade.map(({ grade, count }) => [
          grade ?? "ไม่ระบุ",
          count,
        ])}
      />
    </div>
  );
}

function Numbers({ title, rows }: { title: string; rows: [string, number][] }) {
  return (
    <section>
      <h2 className="mb-2 font-medium">{title}</h2>
      {rows.length === 0 && (
        <p className="text-sm text-muted-foreground">ยังไม่มีใบสมัครที่ส่งแล้ว</p>
      )}
      <dl className="divide-y">
        {rows.map(([label, count]) => (
          <div key={label} className="flex items-baseline justify-between py-2">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-lg font-medium tabular-nums">
              {count.toLocaleString("th-TH")}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
