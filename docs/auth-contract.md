# Auth contract

ข้อตกลงเรื่อง login ระหว่าง frontend กับ backend ถ้าจะเปลี่ยนให้คุยกันทั้งสองฝั่งก่อน แล้วแก้ไฟล์นี้

## ที่อยู่

| | Frontend | Backend |
|---|---|---|
| Dev | `http://localhost:3000` | `http://localhost:3001` |
| เว็บทดสอบ | `https://38.comcamp.io` | `https://38-api.comcamp.io` |
| Production | ยังไม่สรุป | ยังไม่สรุป |

## Endpoint

Frontend เรียกผ่าน `lib/use-auth.ts` เท่านั้น ไม่ต้อง fetch เอง

| ทำอะไร | Endpoint |
|---|---|
| Login ด้วย Google | `POST /api/auth/sign-in/social` |
| Google ส่งกลับมา | `GET /api/auth/callback/google` |
| ดูว่าใคร login อยู่ | `GET /api/auth/get-session` |
| Logout | `POST /api/auth/sign-out` |
| ข้อมูล user (ต้อง login) | `GET /api/users/me` |

`get-session` ตอบ `null` ถ้ายังไม่ login ส่วน `/api/users/me` ตอบ `401`

ตอนเรียก API อื่นที่ต้อง login ให้ใส่ `credentials: "include"` ไม่อย่างนั้น cookie จะไม่ถูกส่งไป

Login ด้วย email/password ปิดอยู่ เปิดได้เฉพาะตอน dev ด้วย `ENABLE_TEST_LOGIN=true` ใน backend

## User

| Field | Type | หมายเหตุ |
|---|---|---|
| `id` | string | |
| `name` | string | ชื่อจาก Google ไม่ใช่ชื่อจริงในใบสมัคร |
| `email` | string | |
| `image` | string หรือ null | |
| `role` | `user`, `admin`, `staff`, `academic`, `regis` | สมัครใหม่ได้ `user` เสมอ |

Backend ส่ง `emailVerified`, `createdAt`, `updatedAt` มาด้วย แต่หน้าเว็บไม่ได้ใช้

## การเก็บข้อมูลบนหน้าเว็บ

- Session อยู่ใน cookie แบบ httpOnly ที่ backend ตั้งให้ อายุ 7 วัน
- ห้ามเก็บ token หรือข้อมูล user ใน localStorage
- หน้าเว็บอ่าน user จาก `useAuth()` ทุกครั้ง
- ข้อมูลใบสมัคร เช่น เลขบัตรประชาชน ไม่อยู่ใน user และไม่ส่งมากับ session

## เส้นทางหลัง login

| เหตุการณ์ | ไปที่ |
|---|---|
| Login สำเร็จ | `/application` |
| Login ไม่สำเร็จหรือกดยกเลิก | `/login?error=...` |
| เข้า `/application` โดยยังไม่ login | `/login` |

การเด้งหน้าใน frontend มีไว้ให้ใช้งานสะดวกเท่านั้น Backend ต้องเช็ก login และ role เองทุก endpoint

## ยังไม่สรุป

- ใครเป็นคนตั้ง role ให้ staff และตั้งที่ไหน

- URL ของ production และการตั้ง cookie ข้าม subdomain
