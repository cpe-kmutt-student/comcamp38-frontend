import Link from "next/link";
import type { ReactNode } from "react";
import { PageMain } from "@/components/motion/page-main";

// กรอบของหน้าร่าง ใช้ทดสอบระหว่างรอดีไซน์จริง
export function DraftPage({
  title,
  description,
  isConnected = false,
  children,
}: {
  title: string;
  description?: string;
  isConnected?: boolean; // ต่อกับ API แล้ว
  children: ReactNode;
}) {
  return (
    <PageMain className="max-w-2xl space-y-8 py-12">
      <Link
        href="/application"
        className="link-slide inline-block text-sm underline underline-offset-4"
      >
        กลับไปใบสมัคร
      </Link>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
        <p className="text-sm text-muted-foreground">
          {isConnected
            ? "หน้าร่างสำหรับทดสอบ อย่าใส่ข้อมูลจริง"
            : "หน้าร่างสำหรับทดสอบ ข้อมูลยังไม่ถูกบันทึก"}
        </p>
      </div>
      {children}
    </PageMain>
  );
}
