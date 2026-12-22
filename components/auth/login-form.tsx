"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PendingButton } from "@/components/motion/pending-button";
import { StatusLine } from "@/components/motion/status-line";
import { useAuth } from "@/lib/use-auth";

export function LoginForm() {
  const { user, isLoading, signInWithGoogle } = useAuth();
  const router = useRouter();
  const callbackFailed = useSearchParams().has("error");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) router.replace("/application");
  }, [user, router]);

  // กด back จากหน้า Google เบราว์เซอร์อาจคืนหน้าเดิมที่ปุ่มยังค้างอยู่
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) setIsSubmitting(false);
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  async function handleSignIn() {
    setError(null);
    setIsSubmitting(true);
    const result = await signInWithGoogle().catch(() => ({
      error: "เชื่อมต่อระบบไม่ได้ ลองใหม่อีกครั้ง",
    }));
    if (result.error) {
      setError(result.error);
      setIsSubmitting(false);
    }
  }

  const message =
    error ?? (callbackFailed ? "เข้าสู่ระบบไม่สำเร็จ ลองใหม่อีกครั้ง" : null);

  return (
    <div className="space-y-4">
      <PendingButton
        className="w-full"
        size="lg"
        disabled={isLoading}
        isPending={isSubmitting}
        pendingText="กำลังไปที่ Google"
        onClick={handleSignIn}
      >
        เข้าสู่ระบบด้วย Google
      </PendingButton>
      <StatusLine message={message} isError />
    </div>
  );
}
