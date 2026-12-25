"use client";

import Link from "next/link";
import { useState } from "react";
import { PendingButton } from "@/components/motion/pending-button";
import { Reveal } from "@/components/motion/reveal";
import { clearAllUnsaved } from "@/lib/unsaved";
import { useAuth } from "@/lib/use-auth";

export function AccountPanel() {
  const { user, signOut } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  if (!user) return null;

  async function handleSignOut() {
    setError(null);
    setIsPending(true);
    const result = await signOut().catch(() => ({
      error: "เชื่อมต่อระบบไม่ได้ ลองใหม่อีกครั้ง",
    }));
    // สำเร็จแล้ว RequireAuth จะพาไป /login เอง
    if (result.error) {
      setError(result.error);
      setIsPending(false);
      return;
    }
    clearAllUnsaved(); // เครื่องอาจใช้ร่วมกันหลายคน
  }

  return (
    <div className="rounded-lg border p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate font-medium">{user.name}</p>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          {user.role !== "user" && (
            <p className="text-sm text-muted-foreground">
              Role: {user.role}{" "}
              <Link
                href="/staff"
                className="link-slide ml-2 text-foreground underline underline-offset-4"
              >
                ไปหน้าทีมงาน
              </Link>
            </p>
          )}
        </div>
        <PendingButton
          variant="outline"
          isPending={isPending}
          pendingText="กำลังออก"
          onClick={handleSignOut}
        >
          ออกจากระบบ
        </PendingButton>
      </div>
      <Reveal show={!!error}>
        <p role="alert" className="pt-4 text-sm text-destructive">
          {error}
        </p>
      </Reveal>
    </div>
  );
}
