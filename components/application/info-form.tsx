"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { useForm } from "react-hook-form";
import { FormField } from "@/components/application/form-field";
import {
  SaveBar,
  SubmittedNotice,
  useSave,
} from "@/components/application/save-bar";
import { LoadState } from "@/components/application/load-state";
import { AutoHeight } from "@/components/motion/auto-height";
import { StatusLine } from "@/components/motion/status-line";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { applicationApi, type Application } from "@/lib/application-api";
import { useApplicationData } from "@/lib/application-data";
import {
  applicantInfoDraftSchema,
  grades,
  infoLabels,
  prefixes,
  shirtSizes,
  type ApplicantInfoValues,
} from "@/schemas/applicant-info";

type InfoKey = keyof ApplicantInfoValues;

const infoKeys = Object.keys(infoLabels) as InfoKey[];

// เลขบัตรเริ่มจากช่องว่างเสมอ เพราะ API ส่งกลับมาแค่ 4 ตัวท้าย
function toFormValues(info: Application["info"]) {
  return Object.fromEntries(
    infoKeys.map((key) => [
      key,
      key === "nationalId" ? "" : (info?.[key] ?? ""),
    ]),
  ) as ApplicantInfoValues;
}

function Group({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-4 text-lg font-medium">{legend}</legend>
      <div className="grid items-start gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function InfoForm() {
  const { data, error, retry, enterClass } = useApplicationData();
  return (
    <div>
      {data ? (
        <div className={enterClass}>
          <InfoFields application={data.application} />
        </div>
      ) : (
        <LoadState error={error} retry={retry} />
      )}
    </div>
  );
}

function InfoFields({ application }: { application: Application }) {
  const { setApplication } = useApplicationData();
  const isSubmitted = application.status === "submitted";
  const [defaultValues] = useState(() => toFormValues(application.info));
  const saved = useRef(defaultValues);
  const [idLast4, setIdLast4] = useState(application.info?.nationalIdLast4);
  const { isSaving, status, save, clearStatus, showInvalid } = useSave();
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    setError,
    formState: { errors },
  } = useForm<ApplicantInfoValues>({
    resolver: zodResolver(applicantInfoDraftSchema),
    defaultValues,
  });

  function getChanges(values: ApplicantInfoValues) {
    return Object.fromEntries(
      infoKeys
        .map((key) => [key, values[key].trim()] as const)
        .filter(([key, value]) => value !== saved.current[key].trim()),
    ) as Partial<ApplicantInfoValues>;
  }

  async function saveChanges(values: ApplicantInfoValues) {
    const changes = getChanges(values);
    if (Object.keys(changes).length > 0) {
      const application = await applicationApi.saveInfo(changes);
      await setApplication(application);
      // ไม่เก็บเลขบัตรเต็มไว้ และล้างช่องเฉพาะเมื่อยังไม่ได้พิมพ์เลขใหม่ทับ
      const { nationalId, ...rest } = changes;
      saved.current = { ...saved.current, ...rest };
      setIdLast4(application.info?.nationalIdLast4);
      if (nationalId && getValues("nationalId").trim() === nationalId) {
        setValue("nationalId", "");
      }
    }
    return Object.keys(getChanges(getValues())).length === 0;
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    const birthDate = event.currentTarget.elements.namedItem("birthDate");
    return handleSubmit((values) => {
      // วันเกิดที่กรอกไม่ครบ browser ส่งมาเป็นค่าว่าง ถ้าไม่ดักจะไปล้างค่าเดิม
      if (
        birthDate instanceof HTMLInputElement &&
        birthDate.validity.badInput
      ) {
        setError(
          "birthDate",
          { message: "เลือกวันเกิดให้ครบ วัน เดือน ปี" },
          { shouldFocus: true },
        );
        return showInvalid();
      }
      return save(() => saveChanges(values));
    }, showInvalid)(event);
  }

  function field(
    name: InfoKey,
    renderControl: (props: ComponentProps<"input">) => ReactNode,
    hint?: string | false,
  ) {
    const error = errors[name]?.message;
    const describedBy = [hint && `${name}-hint`, error && `${name}-error`]
      .filter(Boolean)
      .join(" ");
    return (
      <AutoHeight>
        <FormField id={name} label={infoLabels[name]} error={error}>
          {renderControl({
            id: name,
            "aria-invalid": !!error,
            "aria-describedby": describedBy || undefined,
          })}
          {hint !== undefined && (
            <StatusLine id={`${name}-hint`} message={hint} />
          )}
        </FormField>
      </AutoHeight>
    );
  }

  function input(
    name: InfoKey,
    props?: ComponentProps<"input">,
    hint?: string | false,
  ) {
    return field(
      name,
      (control) => (
        <Input
          autoComplete="off"
          className="disabled:opacity-100"
          {...props}
          {...control}
          {...register(name)}
        />
      ),
      hint,
    );
  }

  function select(name: InfoKey, options: string[]) {
    return field(name, ({ id, ...aria }) => (
      <NativeSelect
        id={id}
        aria-invalid={aria["aria-invalid"]}
        aria-describedby={aria["aria-describedby"]}
        className="w-full has-[select:disabled]:opacity-100"
        {...register(name)}
      >
        <NativeSelectOption value="">เลือก{infoLabels[name]}</NativeSelectOption>
        {options.map((option) => (
          <NativeSelectOption key={option} value={option}>
            {option}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    ));
  }

  // TODO: เอาเลขทดสอบออกตอนเปิดรับสมัครจริง
  const idHint = !idLast4
    ? "ใช้เลขทดสอบ 1234567890121 อย่าใส่เลขจริง"
    : isSubmitted
      ? `ลงท้ายด้วย ${idLast4}`
      : `บันทึกแล้ว ลงท้ายด้วย ${idLast4} เว้นว่างได้ถ้าไม่แก้`;

  return (
    <form
      noValidate
      className="space-y-10"
      onChange={clearStatus}
      onSubmit={submit}
    >
      {isSubmitted && <SubmittedNotice />}
      <fieldset disabled={isSubmitted} className="min-w-0 space-y-10">
        <Group legend="ผู้สมัคร">
          {select("prefixTh", prefixes)}
          {input("nickname")}
          {input("firstNameTh")}
          {input("lastNameTh")}
          {input("firstNameEn", { autoComplete: "given-name" })}
          {input("lastNameEn", { autoComplete: "family-name" })}
          {input("nationalId", { inputMode: "numeric" }, idHint)}
          {input("birthDate", { type: "date", autoComplete: "bday" })}
          {input("phone", { type: "tel", autoComplete: "tel-national" })}
        </Group>

        <Group legend="การศึกษา">
          {input("school")}
          {select("grade", grades)}
          {input("studyPlan")}
          {input("gpax", { inputMode: "decimal" })}
        </Group>

        <Group legend="ผู้ปกครอง">
          {input("guardianName")}
          {input("guardianRelation")}
          {input("guardianPhone", { type: "tel" })}
        </Group>

        <Group legend="สุขภาพและเสื้อ">
          {input("chronicDisease")}
          {input("drugAllergy")}
          {input("foodAllergy")}
          {select("shirtSize", shirtSizes)}
        </Group>
      </fieldset>

      {!isSubmitted && <SaveBar isSaving={isSaving} status={status} />}
    </form>
  );
}
