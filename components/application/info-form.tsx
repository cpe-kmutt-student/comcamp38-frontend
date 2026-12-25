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
import { FormFrame } from "@/components/application/form-frame";
import { SaveBar, useSave } from "@/components/application/save-bar";
import { LoadState } from "@/components/application/load-state";
import { UnsavedOffer } from "@/components/application/unsaved-offer";
import { AutoHeight } from "@/components/motion/auto-height";
import { StatusLine } from "@/components/motion/status-line";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { applicationApi, type Application } from "@/lib/application-api";
import { useApplicationData } from "@/lib/application-data";
import { getLock } from "@/lib/period";
import { useUnsaved } from "@/lib/unsaved";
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
  const lock = data ? getLock(data.application) : null;
  return (
    <div>
      {data ? (
        <FormFrame lock={lock} enterClass={enterClass}>
          <InfoFields application={data.application} isLocked={!!lock} />
        </FormFrame>
      ) : (
        <LoadState error={error} retry={retry} />
      )}
    </div>
  );
}

function InfoFields({
  application,
  isLocked,
}: {
  application: Application;
  isLocked: boolean;
}) {
  const { setApplication, retry } = useApplicationData();
  const formRef = useRef<HTMLFormElement>(null);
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

  const serverValues = toFormValues(application.info);
  const unsaved = useUnsaved(
    "info",
    Object.fromEntries(
      Object.entries(serverValues).filter(([key]) => key !== "nationalId"),
    ),
    isLocked,
  );

  // วันเกิดที่กรอกไม่ครบ browser ส่งมาเป็นค่าว่าง ถ้าไม่ดักจะไปล้างค่าเดิม
  function hasPartialBirthDate() {
    const input = formRef.current?.elements.namedItem("birthDate");
    return input instanceof HTMLInputElement && input.validity.badInput;
  }

  function keepEdits() {
    const changes = getChanges(getValues());
    delete changes.nationalId; // ห้ามเก็บเลขบัตรไว้ในเครื่อง
    if (hasPartialBirthDate()) delete changes.birthDate;
    unsaved.keep(changes, saved.current);
  }

  // เริ่มจากค่าล่าสุดในระบบ แล้วใส่เฉพาะช่องที่ค้างทับลงไป
  function restore() {
    const values = { ...serverValues, ...unsaved.restore() };
    saved.current = serverValues;
    for (const key of infoKeys) setValue(key, values[key]);
  }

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
      const application = await applicationApi
        .saveInfo(changes)
        .catch((error) => {
          retry(); // อาจเพิ่งปิดรับหรือส่งจากแท็บอื่นไปแล้ว
          throw error;
        });
      await setApplication(application);
      // ไม่เก็บเลขบัตรเต็มไว้ และล้างช่องเฉพาะเมื่อยังไม่ได้พิมพ์เลขใหม่ทับ
      const { nationalId, ...rest } = changes;
      saved.current = { ...saved.current, ...rest };
      setIdLast4(application.info?.nationalIdLast4);
      if (nationalId && getValues("nationalId").trim() === nationalId) {
        setValue("nationalId", "");
      }
    }
    keepEdits();
    return Object.keys(getChanges(getValues())).length === 0;
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    return handleSubmit((values) => {
      if (hasPartialBirthDate()) {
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
    ? !isLocked && "ใช้เลขทดสอบ 1234567890121 อย่าใส่เลขจริง"
    : isLocked
      ? `ลงท้ายด้วย ${idLast4}`
      : `บันทึกแล้ว ลงท้ายด้วย ${idLast4} เว้นว่างได้ถ้าไม่แก้`;

  return (
    <>
      <UnsavedOffer
        offer={unsaved.offer}
        isRestored={unsaved.isRestored}
        fields={`ช่อง ${unsaved.offer?.keys
          .map((key) => infoLabels[key as InfoKey])
          .join(", ")}`}
        note={!idLast4 && "เลขบัตรประชาชนไม่ได้เก็บไว้ในเครื่อง ต้องกรอกใหม่"}
        onRestore={restore}
        onDiscard={unsaved.discard}
      />
      <form
        ref={formRef}
        noValidate
        className="space-y-10"
        onChange={() => {
          clearStatus();
          keepEdits();
        }}
        onSubmit={submit}
      >
        {/* ให้เลือกก่อนว่าจะกู้คืนไหม ที่พิมพ์ใหม่จะได้ไม่ทับของที่ค้างอยู่ */}
        <fieldset
          disabled={isLocked || !!unsaved.offer}
          className="min-w-0 space-y-10"
        >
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

        {!isLocked && (
          <SaveBar
            isSaving={isSaving}
            status={status}
            isDisabled={!!unsaved.offer}
          />
        )}
      </form>
    </>
  );
}
