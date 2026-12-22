import { z } from "zod";

export const prefixes = ["นาย", "นางสาว", "เด็กชาย", "เด็กหญิง"];
export const grades = ["ม.4", "ม.5", "ม.6"];
export const shirtSizes = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];

const text = (label: string) =>
  z.string().trim().min(1, `กรอก${label}`).max(200, "กรอกได้ไม่เกิน 200 ตัวอักษร");

const optionalText = z.string().trim().max(200, "กรอกได้ไม่เกิน 200 ตัวอักษร");

const choice = (label: string, options: string[]) =>
  z.string().refine((value) => options.includes(value), `เลือก${label}`);

// พยัญชนะ สระ และวรรณยุกต์ ไม่รวมเลขไทยและ ฿ เว้นวรรคกลางได้ เช่น "ณ อยุธยา"
const thaiName = (label: string) =>
  text(label).regex(
    /^[\u0E01-\u0E3A\u0E40-\u0E4E]+( [\u0E01-\u0E3A\u0E40-\u0E4E]+)*$/,
    `กรอก${label}เป็นตัวอักษรไทยเท่านั้น`,
  );

const englishName = (label: string) =>
  text(label).regex(
    /^[A-Za-z]+([ '-][A-Za-z]+)*$/,
    `กรอก${label}เป็นตัวอักษรอังกฤษเท่านั้น`,
  );

const phone = (label: string) =>
  text(label).regex(/^0\d{9}$/, "กรอกเบอร์โทร 10 หลัก ขึ้นต้นด้วย 0 ไม่ต้องใส่ขีด");

// หลักที่ 13 คำนวณจาก 12 หลักแรก คูณน้ำหนัก 13 ถึง 2
function hasValidChecksum(id: string) {
  const digits = [...id].map(Number);
  const sum = digits
    .slice(0, 12)
    .reduce((total, digit, i) => total + digit * (13 - i), 0);
  return (11 - (sum % 11)) % 10 === digits[12];
}

function isPastDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(year, month - 1, day) < today;
}

export const applicantInfoSchema = z.object({
  prefixTh: choice("คำนำหน้า", prefixes),
  firstNameTh: thaiName("ชื่อภาษาไทย"),
  lastNameTh: thaiName("นามสกุลภาษาไทย"),
  firstNameEn: englishName("ชื่อภาษาอังกฤษ"),
  lastNameEn: englishName("นามสกุลภาษาอังกฤษ"),
  nickname: text("ชื่อเล่น"),
  nationalId: text("เลขบัตรประชาชน")
    .regex(/^\d{13}$/, "กรอกตัวเลข 13 หลัก ไม่ต้องใส่ขีด")
    .refine(hasValidChecksum, "เลขบัตรไม่ถูกต้อง ตรวจกับบัตรอีกครั้ง"),
  birthDate: z.iso
    .date("เลือกวันเกิดให้ครบ วัน เดือน ปี")
    .refine(isPastDate, "เลือกวันเกิดที่เป็นวันก่อนวันนี้"),
  phone: phone("เบอร์โทร"),
  school: text("ชื่อโรงเรียน"),
  grade: choice("ระดับชั้น", grades),
  studyPlan: text("แผนการเรียน"),
  // เก็บเป็นข้อความ เพราะปลายทางเป็น Decimal(3, 2)
  gpax: text("เกรดเฉลี่ยสะสม").regex(
    /^([0-3](\.\d{1,2})?|4(\.0{1,2})?)$/,
    "กรอกตัวเลข 0.00 ถึง 4.00 ทศนิยมไม่เกิน 2 ตำแหน่ง",
  ),
  guardianName: text("ชื่อผู้ปกครอง"),
  guardianRelation: text("ความสัมพันธ์"),
  guardianPhone: phone("เบอร์โทรผู้ปกครอง"),
  chronicDisease: optionalText,
  drugAllergy: optionalText,
  foodAllergy: optionalText,
  shirtSize: choice("ไซซ์เสื้อ", shirtSizes),
});

export type ApplicantInfoValues = z.infer<typeof applicantInfoSchema>;

export const infoLabels: Record<keyof ApplicantInfoValues, string> = {
  prefixTh: "คำนำหน้า",
  firstNameTh: "ชื่อ (ภาษาไทย)",
  lastNameTh: "นามสกุล (ภาษาไทย)",
  firstNameEn: "ชื่อ (ภาษาอังกฤษ)",
  lastNameEn: "นามสกุล (ภาษาอังกฤษ)",
  nickname: "ชื่อเล่น",
  nationalId: "เลขบัตรประชาชน",
  birthDate: "วันเกิด",
  phone: "เบอร์โทร",
  school: "โรงเรียน",
  grade: "ระดับชั้น",
  studyPlan: "แผนการเรียน",
  gpax: "เกรดเฉลี่ยสะสม (GPAX)",
  guardianName: "ชื่อและนามสกุลผู้ปกครอง",
  guardianRelation: "ความสัมพันธ์กับผู้สมัคร",
  guardianPhone: "เบอร์โทรผู้ปกครอง",
  chronicDisease: "โรคประจำตัว (ถ้ามี)",
  drugAllergy: "ยาที่แพ้ (ถ้ามี)",
  foodAllergy: "อาหารที่แพ้ (ถ้ามี)",
  shirtSize: "ไซซ์เสื้อ",
};

const infoKeys = Object.keys(infoLabels) as (keyof ApplicantInfoValues)[];

// ต้องตรงกับ requiredInfo ใน application.service.ts ของ backend
export const requiredInfo = infoKeys.filter(
  (key) => !["chronicDisease", "drugAllergy", "foodAllergy"].includes(key),
);

// ใช้ตอนบันทึกร่าง ช่องว่างผ่านได้ ช่องที่กรอกแล้วต้องถูกรูปแบบ
export const applicantInfoDraftSchema = z
  .record(z.string(), z.string())
  .superRefine((values, context) => {
    for (const key of infoKeys) {
      if (!values[key]?.trim()) continue;
      const result = applicantInfoSchema.shape[key].safeParse(values[key]);
      if (!result.success) {
        context.addIssue({
          code: "custom",
          path: [key],
          message: result.error.issues[0].message,
        });
      }
    }
  }) as unknown as z.ZodType<ApplicantInfoValues, ApplicantInfoValues>;
