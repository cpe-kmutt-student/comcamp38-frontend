"use client";

import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useCallback, useState, type ReactNode } from "react";
import {
  errorMessage,
  loadApplicationData,
  type Application,
  type ApplicationData,
} from "./application-api";

const queryKey = ["application"];

// อยู่ใต้ RequireAuth ที่ key ตาม user เปลี่ยนบัญชีแล้วข้อมูลคนเก่าจึงไม่ค้าง
export function ApplicationDataProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        // เน็ตหลุดหรือโหลดไม่ได้ให้ขึ้น error พร้อมปุ่มลองใหม่ทันที ไม่รอเงียบๆ
        defaultOptions: { queries: { retry: false, networkMode: "always" } },
      }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

// ใช้ข้อมูลร่วมกันทุกหน้า มีของเดิมก็แสดงเลย แล้วโหลดของใหม่เงียบๆ ข้างหลัง
export function useApplicationData() {
  const client = useQueryClient();
  const { data, error, refetch } = useQuery({
    queryKey,
    queryFn: loadApplicationData,
  });

  const setApplication = useCallback(
    async (application: Application) => {
      // ทิ้งคำตอบที่โหลดค้างอยู่ ไม่ให้ข้อมูลเก่ามาทับที่เพิ่งบันทึก
      await client.cancelQueries({ queryKey });
      client.setQueryData<ApplicationData>(
        queryKey,
        (old) => old && { ...old, application },
      );
    },
    [client],
  );

  // ข้อมูลมีอยู่แล้วตอนเปิดหน้า ไม่ต้องเล่นอนิเมชันเข้าซ้ำกับอนิเมชันเปลี่ยนหน้า
  const [wasReady] = useState(!!data);

  return {
    data,
    error: error ? errorMessage(error) : undefined,
    retry: () => void refetch(),
    setApplication,
    enterClass: wasReady ? "" : "enter",
  };
}
