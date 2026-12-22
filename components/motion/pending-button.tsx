"use client";

import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// ข้อความทั้งสองซ้อนกันในช่องเดียว ปุ่มจึงกว้างเท่าเดิมตอนกำลังทำงาน
export function PendingButton({
  isPending,
  pendingText,
  children,
  disabled,
  ...props
}: ComponentProps<typeof Button> & {
  isPending: boolean;
  pendingText: string;
}) {
  const label = "col-start-1 row-start-1 transition duration-200 ease-enter";
  return (
    <Button {...props} disabled={disabled || isPending} focusableWhenDisabled>
      <span className="grid place-items-center">
        <span
          aria-hidden={isPending}
          className={cn(label, isPending && "-translate-y-2 opacity-0")}
        >
          {children}
        </span>
        <span
          aria-hidden={!isPending}
          className={cn(label, !isPending && "translate-y-2 opacity-0")}
        >
          {pendingText}
        </span>
      </span>
    </Button>
  );
}
