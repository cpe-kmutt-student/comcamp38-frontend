"use client";

import { useState, type FormEvent } from "react";
import { FormField } from "@/components/application/form-field";
import { PendingButton } from "@/components/motion/pending-button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { authClient } from "@/lib/auth-client";

// อีเมลต้องตรงกับที่ src/seed.ts ใน backend สร้างไว้
const roles = ["user", "admin", "staff", "academic", "regis"];

export function TestLoginForm() {
  const [error, setError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    const form = new FormData(event.currentTarget);
    setError(undefined);
    setIsSubmitting(true);
    const result = await authClient.signIn
      .email({
        email: `${form.get("role")}@test.local`,
        password: String(form.get("password")),
      })
      .catch(() => null);
    // สำเร็จแล้ว LoginForm จะพาไป /application เอง
    if (!result || result.error) {
      setError("เข้าไม่ได้ เช็กรหัสผ่าน และดูว่ารัน seed ใน backend แล้ว");
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 border-t pt-6">
      <h2 className="font-medium">ผู้ใช้จำลอง (เฉพาะตอนทดสอบ)</h2>
      <FormField id="test-role" label="Role">
        <NativeSelect id="test-role" name="role" className="w-full">
          {roles.map((role) => (
            <NativeSelectOption key={role} value={role}>
              {role}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </FormField>
      <FormField id="test-password" label="รหัสผ่านทดสอบ" error={error}>
        <Input
          id="test-password"
          name="password"
          type="password"
          required
          aria-invalid={!!error}
          aria-describedby={error ? "test-password-error" : undefined}
        />
      </FormField>
      <PendingButton
        type="submit"
        variant="outline"
        className="w-full"
        isPending={isSubmitting}
        pendingText="กำลังเข้าสู่ระบบ"
      >
        เข้าด้วยผู้ใช้จำลอง
      </PendingButton>
    </form>
  );
}
