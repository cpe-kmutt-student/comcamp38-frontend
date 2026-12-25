import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageMain } from "@/components/motion/page-main";

export const metadata: Metadata = { title: "นโยบายความเป็นส่วนตัว" };

// TODO: ฉบับของเว็บทดสอบ ต้องเขียนฉบับจริงก่อนเปิดรับสมัคร
export default function PrivacyPage() {
  return (
    <PageMain className="max-w-2xl space-y-8 py-12">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">นโยบายความเป็นส่วนตัว</h1>
        <p className="text-muted-foreground">
          ฉบับนี้ใช้กับเว็บทดสอบของ ComCamp 38 เท่านั้น
        </p>
      </div>

      <Section title="ข้อมูลที่เราเก็บ">
        <ul className="list-disc space-y-1 pl-5">
          <li>ชื่อ อีเมล และรูปโปรไฟล์จากบัญชี Google ที่ใช้เข้าสู่ระบบ</li>
          <li>ข้อมูลและคำตอบที่กรอกในใบสมัคร</li>
          <li>คำถามที่ส่งถึงพี่ค่าย และคำตอบ</li>
          <li>IP และชนิดเบราว์เซอร์ตอนเข้าสู่ระบบ</li>
        </ul>
        <p>
          สิ่งที่พิมพ์แล้วยังไม่กดบันทึกจะเก็บไว้ในเครื่องที่ใช้อยู่ไม่เกิน 7 วัน
          และลบเมื่อออกจากระบบ ไม่รวมเลขบัตรประชาชน
        </p>
        <p>เราไม่เห็นรหัสผ่าน อีเมลในกล่องจดหมาย หรือไฟล์ในบัญชี Google</p>
      </Section>

      <Section title="ใช้ทำอะไร">
        <p>
          ใช้ทดสอบระบบรับสมัครเท่านั้น ไม่นำไปคัดเลือก ไม่ขาย และไม่ใช้โฆษณา ข้อมูลอยู่ใน server
          ของค่าย คนที่เข้าดูได้คือทีมเทคนิคของค่าย ส่วนการรับส่งข้อมูลผ่าน Cloudflare
        </p>
      </Section>

      <Section title="เก็บนานแค่ไหน">
        <p>
          เราจะลบข้อมูลทดสอบทั้งหมดก่อนเปิดรับสมัครจริง ถ้าอยากให้ลบก่อนหน้านั้น
          แจ้งทีมเทคนิคคนที่ส่งลิงก์นี้ให้
        </p>
      </Section>

      <Section title="ยกเลิกการเชื่อมกับ Google">
        <p>
          เปิด{" "}
          <a
            href="https://myaccount.google.com/connections"
            className="link-slide underline underline-offset-4"
          >
            หน้าจัดการบัญชี Google
          </a>{" "}
          แล้วลบ ComCamp 38 ออกได้ทุกเมื่อ
        </p>
      </Section>
    </PageMain>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-medium">{title}</h2>
      {children}
    </section>
  );
}
