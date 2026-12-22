import type { ReactNode } from "react";
import { StatusLine } from "@/components/motion/status-line";
import { Label } from "@/components/ui/label";

// ช่องกรอกต้องใส่ id={id}, aria-invalid={!!error} และ aria-describedby={error ? `${id}-error` : undefined}
export function FormField({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="leading-normal">
        {label}
      </Label>
      {children}
      <StatusLine id={`${id}-error`} message={error} isError />
    </div>
  );
}
