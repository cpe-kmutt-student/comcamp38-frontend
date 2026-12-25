"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

// อยู่ใต้ RequireAuth ที่ key ตาม user เปลี่ยนบัญชีแล้วข้อมูลคนเก่าจึงไม่ค้าง
export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        // เน็ตหลุดหรือโหลดไม่ได้ให้ขึ้น error พร้อมปุ่มลองใหม่ทันที ไม่รอเงียบๆ
        defaultOptions: { queries: { retry: false, networkMode: "always" } },
      }),
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
