// TODO: เอาออกพร้อม noindex ใน app/layout.tsx และ public/_headers ตอนเปิดรับสมัครจริง
export function TestSiteBanner() {
  return (
    <p className="border-b bg-muted px-4 py-2 text-center text-sm">
      เว็บทดสอบ อย่าใส่ข้อมูลจริง ข้อมูลทั้งหมดจะถูกลบก่อนเปิดรับสมัคร
    </p>
  );
}
