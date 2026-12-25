"use client";

import { useIsPresent } from "motion/react";
import { useState, type ComponentProps, type Ref } from "react";
import { useForm } from "react-hook-form";
import { FormField } from "@/components/application/form-field";
import { useSave } from "@/components/application/save-bar";
import { PendingButton } from "@/components/motion/pending-button";
import { StatusLine } from "@/components/motion/status-line";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import type { ApplicationInfo } from "@/lib/application-api";
import { staffApi } from "@/lib/staff-api";
import {
  applicantInfoSchema,
  grades,
  infoLabels,
  prefixes,
  shirtSizes,
  type ApplicantInfoValues,
} from "@/schemas/applicant-info";
import { useUpdateApplication } from "./application-cache";

type InfoKey = keyof ApplicantInfoValues;

const infoKeys = Object.keys(infoLabels) as InfoKey[];

export const infoGroups: { title: string; keys: InfoKey[] }[] = [
  {
    title: "ผู้สมัคร",
    keys: [
      "prefixTh",
      "nickname",
      "firstNameTh",
      "lastNameTh",
      "firstNameEn",
      "lastNameEn",
      "nationalId",
      "birthDate",
      "phone",
    ],
  },
  { title: "การศึกษา", keys: ["school", "grade", "studyPlan", "gpax"] },
  {
    title: "ผู้ปกครอง",
    keys: ["guardianName", "guardianRelation", "guardianPhone"],
  },
  {
    title: "สุขภาพและเสื้อ",
    keys: ["chronicDisease", "drugAllergy", "foodAllergy", "shirtSize"],
  },
];

const choices: Partial<Record<InfoKey, string[]>> = {
  prefixTh: prefixes,
  grade: grades,
  shirtSize: shirtSizes,
};

const inputProps: Partial<Record<InfoKey, ComponentProps<"input">>> = {
  nationalId: { inputMode: "numeric" },
  birthDate: { type: "date" },
  phone: { type: "tel" },
  gpax: { inputMode: "decimal" },
  guardianPhone: { type: "tel" },
};

// เลขบัตรเริ่มจากช่องว่างเสมอ เพราะ API ส่งมาแค่ 4 ตัวท้าย
function toFormValues(info: ApplicationInfo) {
  return Object.fromEntries(
    infoKeys.map((key) => [key, key === "nationalId" ? "" : (info[key] ?? "")]),
  ) as ApplicantInfoValues;
}

function getChanges(values: ApplicantInfoValues, saved: ApplicantInfoValues) {
  return Object.fromEntries(
    infoKeys
      .map((key) => [key, values[key].trim()] as const)
      .filter(([key, value]) => value !== saved[key].trim()),
  ) as Partial<ApplicantInfoValues>;
}

export function InfoEditForm({
  applicationId,
  info,
  headingRef,
  onClose,
}: {
  applicationId: string;
  info: ApplicationInfo;
  headingRef: Ref<HTMLHeadingElement>;
  onClose: (isSaved: boolean) => void;
}) {
  const updateApplication = useUpdateApplication(applicationId);
  const isPresent = useIsPresent();
  const [saved, setSaved] = useState(() => toFormValues(info));
  const { isSaving, status, save, clearStatus, showInvalid } = useSave();
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<ApplicantInfoValues>({ defaultValues: saved });

  // ตรวจเฉพาะช่องที่แก้ ค่าเดิมที่ไม่ตรงรูปแบบจะได้ไม่ขวางการแก้ช่องอื่น
  function check(key: InfoKey, value: string) {
    if (value.trim() === saved[key].trim()) return true;
    const result = applicantInfoSchema.shape[key].safeParse(value);
    return result.success || result.error.issues[0].message;
  }

  async function saveChanges(values: ApplicantInfoValues) {
    const changes = getChanges(values, saved);
    if (Object.keys(changes).length === 0) {
      onClose(false);
      return true;
    }
    const application = await staffApi.updateInfo(applicationId, changes);
    await updateApplication({ info: application.info });
    // ไม่เก็บเลขบัตรเต็มไว้ และล้างช่องเฉพาะเมื่อยังไม่ได้พิมพ์เลขใหม่ทับ
    const { nationalId, ...rest } = changes;
    const nextSaved = { ...saved, ...rest };
    setSaved(nextSaved);
    if (nationalId && getValues("nationalId").trim() === nationalId) {
      setValue("nationalId", "");
    }
    // พิมพ์ต่อระหว่างบันทึก ให้อยู่ในฟอร์มต่อ
    if (Object.keys(getChanges(getValues(), nextSaved)).length > 0) {
      return false;
    }
    onClose(true);
    return true;
  }

  function field(key: InfoKey) {
    const error = errors[key]?.message;
    const hint =
      key === "nationalId" && info.nationalIdLast4
        ? `ตอนนี้ลงท้ายด้วย ${info.nationalIdLast4} เว้นว่างถ้าไม่แก้`
        : undefined;
    const control = {
      id: key,
      "aria-invalid": !!error,
      "aria-describedby":
        [hint && `${key}-hint`, error && `${key}-error`]
          .filter(Boolean)
          .join(" ") || undefined,
      ...register(key, { validate: (value) => check(key, value) }),
    };
    const options = choices[key];
    return (
      <FormField key={key} id={key} label={infoLabels[key]} error={error}>
        {options ? (
          <NativeSelect className="w-full" {...control}>
            <NativeSelectOption value="">
              เลือก{infoLabels[key]}
            </NativeSelectOption>
            {/* ค่าเดิมอาจไม่อยู่ในตัวเลือก ถ้าไม่ใส่ไว้ช่องจะกลายเป็นว่าง */}
            {[...new Set([...options, saved[key]])]
              .filter(Boolean)
              .map((option) => (
                <NativeSelectOption key={option} value={option}>
                  {option}
                </NativeSelectOption>
              ))}
          </NativeSelect>
        ) : (
          <Input autoComplete="off" {...inputProps[key]} {...control} />
        )}
        {hint && (
          <p id={`${key}-hint`} className="text-sm text-muted-foreground">
            {hint}
          </p>
        )}
      </FormField>
    );
  }

  return (
    <form
      noValidate
      // ระหว่างจางออกยังกดได้ ถ้าไม่ปิดไว้อาจบันทึกค่าที่เพิ่งยกเลิก
      inert={!isPresent}
      className="space-y-8"
      onChange={clearStatus}
      onSubmit={handleSubmit(
        (values) => save(() => saveChanges(values)),
        showInvalid,
      )}
    >
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="scroll-mt-12 text-lg font-medium outline-none"
      >
        แก้ไขข้อมูล
      </h2>
      {infoGroups.map(({ title, keys }) => (
        <fieldset key={title} className="min-w-0">
          <legend className="mb-4 font-medium">{title}</legend>
          <div className="grid items-start gap-4 sm:grid-cols-2">
            {keys.map(field)}
          </div>
        </fieldset>
      ))}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <PendingButton
            type="submit"
            size="lg"
            isPending={isSaving}
            pendingText="กำลังบันทึก"
          >
            บันทึกข้อมูล
          </PendingButton>
          <Button
            size="lg"
            variant="outline"
            disabled={isSaving}
            onClick={() => onClose(false)}
          >
            ยกเลิก
          </Button>
        </div>
        <StatusLine {...status} />
      </div>
    </form>
  );
}
