"use client";

import { useRouter } from "next/navigation";
import { Fragment, useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/use-auth";

// กันหน้าเฉยๆ เพื่อ UX ส่วนสิทธิ์จริงต้องเช็กที่ backend ทุก endpoint
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, isLoading, error, retry } = useAuth();
  const router = useRouter();
  const shouldRedirect = !isLoading && !error && !user;

  useEffect(() => {
    if (shouldRedirect) router.replace("/login");
  }, [shouldRedirect, router]);

  if (error && !user) {
    return (
      <div
        role="alert"
        className="enter mx-auto max-w-md space-y-4 px-4 py-24 text-center"
      >
        <p>{error}</p>
        <Button onClick={retry}>ลองใหม่</Button>
      </div>
    );
  }

  if (!user) {
    return (
      <p
        role="status"
        className="enter-late px-4 py-24 text-center text-muted-foreground"
      >
        กำลังโหลด
      </p>
    );
  }

  // key ตาม user ข้อมูลในฟอร์มของคนเก่าจะไม่ค้างเมื่อเปลี่ยนบัญชี
  return <Fragment key={user.id}>{children}</Fragment>;
}
