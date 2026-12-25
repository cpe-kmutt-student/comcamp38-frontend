"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { PageMain } from "@/components/motion/page-main";
import { useAuth, type UserRole } from "@/lib/use-auth";
import { cn } from "@/lib/utils";
import { RequireRole } from "./require-role";

const links: { href: string; label: string; roles: UserRole[] }[] = [
  { href: "/staff", label: "ภาพรวม", roles: ["staff", "regis", "academic"] },
  { href: "/staff/applications", label: "ใบสมัคร", roles: ["regis"] },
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
