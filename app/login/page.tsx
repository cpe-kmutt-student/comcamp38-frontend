import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { TestLoginForm } from "@/components/auth/test-login-form";
import { PageMain } from "@/components/motion/page-main";
import { PendingButton } from "@/components/motion/pending-button";

export const metadata: Metadata = { title: "เข้าสู่ระบบ" };

const showTestLogin =
  process.env.NEXT_PUBLIC_TEST_LOGIN === "true" &&
  process.env.NEXT_PUBLIC_USE_MOCK !== "true";

export default function LoginPage() {
  return (
    <PageMain className="max-w-sm space-y-6 py-24">
      <h1 className="text-2xl font-semibold">เข้าสู่ระบบ</h1>
      {/* div นี้อยู่ตลอด อนิเมชันจึงไม่เล่นซ้ำตอน LoginForm มาแทน fallback */}
      <div>
        <Suspense fallback={<LoginFallback />}>
          <LoginForm />
        </Suspense>
      </div>
      {showTestLogin && <TestLoginForm />}
      <p className="text-sm text-muted-foreground">
        อ่าน{" "}
        <Link
          href="/privacy"
          className="link-slide underline underline-offset-4"
        >
          นโยบายความเป็นส่วนตัว
        </Link>
      </p>
    </PageMain>
  );
}

// หน้าตาและความสูงเท่ากับ LoginForm ตอนกำลังโหลด (ปุ่ม + ช่องไฟ + บรรทัด error)
function LoginFallback() {
  return (
    <div className="h-18">
      <PendingButton
        className="w-full"
        size="lg"
        disabled
        isPending={false}
        pendingText="กำลังไปที่ Google"
      >
        เข้าสู่ระบบด้วย Google
      </PendingButton>
    </div>
  );
}
