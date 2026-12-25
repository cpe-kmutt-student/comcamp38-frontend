"use client";

import { useRef, useState, type FormEvent } from "react";
import { FormField } from "@/components/application/form-field";
import { SaveBar, useSave } from "@/components/application/save-bar";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import type { ApplicationResult } from "@/lib/application-api";
import {
  resultLabels,
  staffApi,
  type StaffApplication,
} from "@/lib/staff-api";
import { useUpdateApplication } from "./application-cache";

export function ResultForm({ application }: { application: StaffApplication }) {
  const { id } = application;
  const updateApplication = useUpdateApplication(id);
  // null = ยังไม่ได้แก้ ให้แสดงค่าล่าสุดจากระบบ
  const [draft, setDraft] = useState<ApplicationResult | null>(null);
  const latest = useRef(draft);
  const { isSaving, status, save, clearStatus } = useSave();

  function change(value: ApplicationResult | null) {
    latest.current = value;
    setDraft(value);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void save(async () => {
      const sent = latest.current;
      const { result } = await staffApi.setResult(
        id,
        sent ?? application.result,
      );
      await updateApplication({ result });
      if (latest.current !== sent) return false;
      change(null);
      return true;
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border p-4">
      <h2 className="text-lg font-medium">ผลคัดเลือก</h2>
      <FormField id="result" label="ผล">
        <NativeSelect
          id="result"
          className="w-full"
          aria-describedby="result-note"
          value={draft ?? application.result}
          onChange={(event) => {
            change(event.target.value as ApplicationResult);
            clearStatus();
          }}
        >
          {Object.entries(resultLabels).map(([value, label]) => (
            <NativeSelectOption key={value} value={value}>
              {label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </FormField>
      <p id="result-note" className="text-sm text-muted-foreground">
        น้องเห็นผลหลังถึงเวลาประกาศเท่านั้น ถ้าประกาศไปแล้ว บันทึกแล้วน้องเห็นทันที
      </p>
      <SaveBar isSaving={isSaving} status={status} />
    </form>
  );
}
