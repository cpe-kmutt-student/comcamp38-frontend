"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import {
  errorMessage,
  loadApplicationData,
  type Application,
  type ApplicationData,
} from "./application-api";
import { clearUserUnsaved } from "./unsaved";
import { useAuth } from "./use-auth";

const queryKey = ["application"];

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

  // ส่งใบสมัครแล้ว ข้อมูลที่ค้างในเครื่องไม่ได้ใช้อีก
  const userId = useAuth().user?.id;
  const isSubmitted = data?.application.status === "submitted";
  useEffect(() => {
    if (isSubmitted && userId) clearUserUnsaved(userId);
  }, [isSubmitted, userId]);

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
