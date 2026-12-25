import { reviewLabels, type ReviewStatus } from "@/lib/staff-api";
import { cn } from "@/lib/utils";

const styles: Record<ReviewStatus, string> = {
  pending: "border text-muted-foreground",
  approved: "bg-primary text-primary-foreground",
  needs_fix: "bg-destructive/10 text-destructive",
};

export function ReviewBadge({ status }: { status: ReviewStatus }) {
  return (
    <span
      className={cn(
        "inline-block rounded-md px-2 py-0.5 text-xs font-medium",
        styles[status],
      )}
    >
      {reviewLabels[status]}
    </span>
  );
}
