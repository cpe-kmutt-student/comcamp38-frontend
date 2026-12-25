"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { PageMain } from "@/components/motion/page-main";
import { staffApi } from "@/lib/staff-api";
import { useAuth, type UserRole } from "@/lib/use-auth";
import { cn } from "@/lib/utils";
import { RequireRole } from "./require-role";

const links: { href: string; label: string; roles: UserRole[] }[] = [
  { href: "/staff", label: "ภาพรวม", roles: ["staff", "regis", "academic"] },
  { href: "/staff/applications", label: "ใบสมัคร", roles: ["regis"] },
  { href: "/staff/help", label: "คำถามจากน้อง", roles: ["regis"] },
  { href: "/staff/grading", label: "ตรวจคำตอบ", roles: ["regis", "academic"] },
  { href: "/staff/questions", label: "คำถามใบสมัคร", roles: ["regis", "academic"] },
  { href: "/staff/settings", label: "วันรับสมัคร", roles: [] },
  { href: "/staff/emails", label: "คิวอีเมล", roles: [] },
  { href: "/staff/accounts", label: "สิทธิ์ทีมงาน", roles: [] },
];

// กรอบของทุกหน้าฝั่งทีมงาน roles คือ role ที่เข้าได้นอกจาก admin
export function StaffPage({
  title,
  roles,
  children,
}: {
  title: string;
  roles: UserRole[];
  children: ReactNode;
}) {
  const { user } = useAuth();
  const pathname = usePathname().replace(/\/$/, "");
  const visible = links.filter(
    (link) =>
      user && (user.role === "admin" || link.roles.includes(user.role)),
  );

  return (
    <PageMain className="max-w-5xl space-y-8 py-8">
      <nav
        aria-label="เมนูทีมงาน"
        className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b pb-4 text-sm"
      >
        {visible.map(({ href, label }) => {
          const isCurrent =
            href === "/staff" ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={isCurrent ? "page" : undefined}
              className={cn(
                "py-1 underline-offset-8 transition-colors duration-200 hover:text-foreground",
                isCurrent
                  ? "font-medium underline"
                  : "text-muted-foreground",
              )}
            >
              {label}
              {href === "/staff/help" && <OpenHelpCount />}
            </Link>
          );
        })}
        <Link
          href="/application"
          className="link-slide py-1 text-muted-foreground underline underline-offset-4 sm:ml-auto"
        >
          บัญชีของฉัน
        </Link>
      </nav>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <div>
        <RequireRole roles={roles}>{children}</RequireRole>
      </div>
    </PageMain>
  );
}

// จำนวนเรื่องที่ยังไม่ตอบ เช็กใหม่ทุกนาที ใช้ข้อมูลชุดเดียวกับหน้าแรกของ /staff/help
function OpenHelpCount() {
  const { data } = useQuery({
    queryKey: ["staff", "help", "open", 1],
    queryFn: () => staffApi.helpRequests("open", 1),
    refetchInterval: 60_000,
  });
  if (!data?.total) return null;
  return (
    <span className="ml-1.5 rounded-md bg-destructive/10 px-1.5 py-0.5 text-xs font-medium text-destructive tabular-nums">
      {data.total}
      <span className="sr-only"> เรื่องรอตอบ</span>
    </span>
  );
}
