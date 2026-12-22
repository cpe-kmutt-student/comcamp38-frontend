import Link from "next/link";
import { PageMain } from "@/components/motion/page-main";
import { buttonVariants } from "@/components/ui/button";

// TODO: แทนด้วย landing จริงเมื่อได้ดีไซน์จากฝ่ายกราฟิก
export default function HomePage() {
  return (
    <PageMain className="flex max-w-2xl flex-col items-start justify-center gap-6 py-24">
      <h1 className="text-4xl font-semibold">ComCamp 38</h1>
      <p className="text-lg text-muted-foreground">
        เว็บรับสมัครฉบับทดสอบ ลองเข้าสู่ระบบ กรอกใบสมัคร แล้วกดส่งได้เลย
      </p>
      <Link href="/login" className={buttonVariants({ size: "lg" })}>
        เข้าสู่ระบบ
      </Link>
    </PageMain>
  );
}
