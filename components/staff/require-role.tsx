"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAuth, type UserRole } from "@/lib/use-auth";

// admin เข้าได้ทุกหน้า ส่วนสิทธิ์จริงเช็กที่ backend ทุก endpoint
export function RequireRole({
  roles,
  children,
}: {
  roles: UserRole[];
  children: ReactNode;
}) {
  const { user } = useAuth();
  if (user && (user.role === "admin" || roles.includes(user.role))) {
    return children;
  }
  return (
    <div className="space-y-4">
      <p role="alert">บัญชีนี้ไม่มีสิทธิ์เข้าหน้านี้ ถ้าควรเข้าได้ให้แจ้งผู้ดูแลระบบ</p>
      <Link
        href="/application"
        className="link-slide inline-block text-sm underline underline-offset-4"
      >
        ไปหน้าใบสมัคร
      </Link>
    </div>
  );
}
