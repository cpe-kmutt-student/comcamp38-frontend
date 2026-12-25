"use client";

import { useQueryClient } from "@tanstack/react-query";
import { staffApi, type StaffApplication } from "@/lib/staff-api";

export const applicationQuery = (id: string | null) => ({
  queryKey: ["staff", "application", id],
  queryFn: () => staffApi.application(id!),
  enabled: !!id,
});

// ใส่เฉพาะส่วนที่เพิ่งบันทึก เพราะหน้านี้บันทึกหลายส่วนพร้อมกันได้
// คำตอบที่มาถึงทีหลังอาจมีค่าเก่าของส่วนอื่นติดมา
export function useUpdateApplication(id: string) {
  const client = useQueryClient();
  return async (changes: Partial<StaffApplication>) => {
    const { queryKey } = applicationQuery(id);
    await client.cancelQueries({ queryKey });
    client.setQueryData<StaffApplication>(
      queryKey,
      (current) => current && { ...current, ...changes },
    );
    void client.invalidateQueries({ queryKey: ["staff", "applications"] });
    void client.invalidateQueries({ queryKey: ["staff", "stats"] });
  };
}
