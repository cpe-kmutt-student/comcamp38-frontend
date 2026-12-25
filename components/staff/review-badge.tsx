import type { ReactNode } from "react";
import type { ApplicationResult } from "@/lib/application-api";
import {
  resultLabels,
  reviewLabels,
  type ReviewStatus,
} from "@/lib/staff-api";
import { cn } from "@/lib/utils";

const quiet = "border text-muted-foreground";
const good = "bg-primary text-primary-foreground";
const bad = "bg-destructive/10 text-destructive";

const reviewStyles: Record<ReviewStatus, string> = {
  pending: quiet,
  approved: good,
  needs_fix: bad,
};

const resultStyles: Record<ApplicationResult, string> = {
  pending: quiet,
  passed: good,
  reserved: quiet,
  failed: bad,
};

function Badge({ style, children }: { style: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-block rounded-md px-2 py-0.5 text-xs font-medium",
        style,
      )}
    >
      {children}
    </span>
  );
}

export function ReviewBadge({ status }: { status: ReviewStatus }) {
  return <Badge style={reviewStyles[status]}>{reviewLabels[status]}</Badge>;
}

export function ResultBadge({ result }: { result: ApplicationResult }) {
  return <Badge style={resultStyles[result]}>ผล: {resultLabels[result]}</Badge>;
}
