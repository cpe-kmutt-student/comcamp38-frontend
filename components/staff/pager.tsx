import { Button } from "@/components/ui/button";

export function Pager({
  page,
  total,
  pageSize,
  onChange,
}: {
  page: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
}) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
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
