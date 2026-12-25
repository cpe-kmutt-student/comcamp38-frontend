# ComCamp 38 Frontend

Next.js 16 (App Router), Tailwind CSS v4, shadcn/ui, Better Auth

## เริ่มใช้งาน

```bash
npm install
cp .env.example .env.local
npm run dev
```

เปิด http://localhost:3000

ถ้าไม่อยากรัน backend ให้ตั้ง `NEXT_PUBLIC_USE_MOCK=true` ใน `.env.local` แล้วเริ่ม dev server ใหม่ ปุ่ม login จะใช้ user ปลอมแทน

## ผู้ใช้จำลอง

ใช้ลอง login กับ backend จริงระหว่างยังไม่มี Google Client ID

1. ใน backend ตั้ง `ENABLE_TEST_LOGIN=true` กับ `TEST_USER_PASSWORD` ใน `.env` แล้วรัน `npm run seed`
2. ใน frontend ตั้ง `NEXT_PUBLIC_TEST_LOGIN=true` ใน `.env.local` แล้วเริ่ม dev server ใหม่
3. เปิด `/login` เลือก role แล้วใส่รหัสจากข้อ 1

ห้ามเปิดสองค่านี้บน production

หน้าใน `app/application/` เป็นหน้าร่างไว้ทดสอบ ทุกหน้าใช้ข้อมูลจาก backend แล้ว

หน้าใน `app/staff/` เป็นของทีมงาน มียอดผู้สมัคร ตรวจใบสมัคร ให้คะแนน ตั้งผล ตอบคำถามน้อง จัดการคำถามใบสมัคร ตั้งวันรับสมัคร ดูคิวอีเมล และให้สิทธิ์ แต่ละ role เห็นเมนูไม่เท่ากัน

## Deploy

`npm run build` สร้างเว็บเป็นไฟล์ใน `out/` สำหรับ Cloudflare Pages ตั้ง `NEXT_PUBLIC_BACKEND_URL` ตอน build ด้วย

## โครงสร้าง

| ที่ | มีอะไร |
|---|---|
| `app/` | หน้าเว็บ แต่ละโฟลเดอร์คือหนึ่ง URL |
| `components/ui/` | component จาก shadcn เพิ่มด้วย `npx shadcn@latest add <ชื่อ>` |
| `components/auth/` | ปุ่ม login, ตัวกันหน้า, แถบบัญชี |
| `components/motion/` | ชุดอนิเมชันกลาง ใช้ตัวนี้เมื่อมีของโผล่ หาย หรือเปลี่ยน หน้าจะได้ไม่กระโดด |
| `lib/application-api.ts` | เรียก API ใบสมัคร และสลับไปใช้ mock |
| `components/motion/page-main.tsx` | ใช้แทน `<main>` ทุกหน้า เล่นอนิเมชันเฉพาะตอนเปิดเว็บครั้งแรก |
| `lib/application-data.tsx` | ข้อมูลใบสมัครที่ใช้ร่วมกันทุกหน้า (TanStack Query) |
| `lib/files.ts` | รายการเอกสารที่ต้องส่ง และที่อยู่ไฟล์ |
| `lib/help-api.ts` | เรียก API ถามพี่ค่าย |
| `lib/period.ts` | สถานะเปิด-ปิดรับสมัคร และวันเวลาแบบไทย |
| `lib/unsaved.ts` | เก็บค่าที่ยังไม่บันทึกไว้ในเครื่อง ปุ่มออกจากระบบทุกปุ่มต้องเรียก `clearAllUnsaved()` |
| `lib/staff-api.ts` | เรียก API ฝั่งทีมงาน |
| `lib/use-auth.ts` | hook สำหรับอ่าน user, login, logout |
| `docs/auth-contract.md` | ข้อตกลงกับ backend |
