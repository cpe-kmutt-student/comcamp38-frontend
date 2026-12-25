"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type FormEvent } from "react";
import { FormField } from "@/components/application/form-field";
import { LoadState } from "@/components/application/load-state";
import { PendingButton } from "@/components/motion/pending-button";
import { StatusLine } from "@/components/motion/status-line";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { errorMessage } from "@/lib/application-api";
import {
  roleLabels,
  staffApi,
  type Account,
  type StaffRole,
} from "@/lib/staff-api";
import { useAuth, type UserRole } from "@/lib/use-auth";

export function AccountsView() {
  const { user } = useAuth();
  const client = useQueryClient();
  const isBusy = useRef(false);
  const [pending, setPending] = useState<string | null>(null); // อีเมลที่กำลังบันทึก
  const [status, setStatus] = useState({ message: "", isError: false });
  const { data, error, refetch } = useQuery({
    queryKey: ["staff", "accounts"],
    queryFn: staffApi.accounts,
  });

  async function setRole(email: string, role: UserRole) {
    if (isBusy.current) return false;
    if (email.toLowerCase() === user?.email.toLowerCase()) {
      setStatus({ message: "เปลี่ยนสิทธิ์ของตัวเองไม่ได้", isError: true });
      return false;
    }
    isBusy.current = true;
    setPending(email);
    setStatus((current) => ({ ...current, message: "" }));
    try {
      const saved = await staffApi.setRole(email, role);
      await client.invalidateQueries({ queryKey: ["staff", "accounts"] });
      setStatus({
        message:
          role === "user"
            ? `ถอนสิทธิ์ ${saved.email} แล้ว`
            : `ให้สิทธิ์ ${role} กับ ${saved.email} แล้ว`,
        isError: false,
      });
      return true;
    } catch (error) {
      setStatus({ message: errorMessage(error), isError: true });
      return false;
    } finally {
      isBusy.current = false;
      setPending(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const saved = await setRole(
      String(values.get("email")).trim(),
      values.get("role") as StaffRole,
    );
    if (saved) form.reset();
  }

  return (
    <div className="max-w-2xl space-y-10">
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-muted-foreground">
          เจ้าตัวต้องเข้าสู่ระบบด้วย Google ก่อนหนึ่งครั้ง ถ้ามีสิทธิ์อยู่แล้ว ใส่อีเมลเดิมเพื่อเปลี่ยนได้
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="email" label="อีเมล">
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="off"
            />
          </FormField>
          <FormField id="role" label="สิทธิ์">
            <NativeSelect id="role" name="role" className="w-full">
              {Object.entries(roleLabels).map(([value, label]) => (
                <NativeSelectOption key={value} value={value}>
                  {label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </FormField>
        </div>
        <PendingButton
          type="submit"
          size="lg"
          isPending={pending !== null}
          pendingText="กำลังบันทึก"
        >
          ให้สิทธิ์
        </PendingButton>
        <StatusLine {...status} />
      </form>

      <section>
        <h2 className="mb-4 text-lg font-medium">คนที่มีสิทธิ์ตอนนี้</h2>
        {data ? (
          <ul className="enter divide-y rounded-lg border">
            {data.map((account) => (
              <AccountRow
                key={account.id}
                account={account}
                isSelf={account.id === user?.id}
                isPending={pending !== null}
                onRemove={() => void setRole(account.email, "user")}
              />
            ))}
          </ul>
        ) : (
          <LoadState
            error={error ? errorMessage(error) : undefined}
            retry={() => void refetch()}
          />
        )}
      </section>
    </div>
  );
}

function AccountRow({
  account,
  isSelf,
  isPending,
  onRemove,
}: {
  account: Account;
  isSelf: boolean;
  isPending: boolean;
  onRemove: () => void;
}) {
  const [isAsking, setIsAsking] = useState(false);
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 p-4 text-sm">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{account.name}</p>
        <p className="truncate text-muted-foreground">{account.email}</p>
        <p className="text-muted-foreground">
          {roleLabels[account.role as StaffRole]}
        </p>
      </div>
      {isSelf ? (
        <span className="text-muted-foreground">บัญชีของคุณ</span>
      ) : isAsking ? (
        <div className="flex gap-2">
          <Button
            variant="destructive"
            disabled={isPending}
            aria-label={`ยืนยันถอนสิทธิ์ ${account.email}`}
            onClick={onRemove}
          >
            ยืนยันถอน
          </Button>
          <Button
            autoFocus
            variant="outline"
            disabled={isPending}
            onClick={() => setIsAsking(false)}
          >
            ยกเลิก
          </Button>
        </div>
      ) : (
        <Button
          variant="outline"
          disabled={isPending}
          aria-label={`ถอนสิทธิ์ ${account.email}`}
          onClick={() => setIsAsking(true)}
        >
          ถอนสิทธิ์
        </Button>
      )}
    </li>
  );
}
