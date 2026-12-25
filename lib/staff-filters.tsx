"use client";

import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import type { ApplicationFilters } from "./staff-api";

type State = [
  ApplicationFilters,
  Dispatch<SetStateAction<ApplicationFilters>>,
];

const FiltersContext = createContext<State | null>(null);

// อยู่ใน layout เปิดใบสมัครแล้วกลับมา ตัวกรองจึงยังอยู่
// ไม่เก็บใน URL เพราะคำค้นเป็นชื่อหรือเบอร์ของน้อง
export function StaffFiltersProvider({ children }: { children: ReactNode }) {
  const state = useState<ApplicationFilters>({
    search: "",
    status: "submitted",
    reviewStatus: "",
    result: "",
    page: 1,
  });
  return <FiltersContext value={state}>{children}</FiltersContext>;
}

export function useStaffFilters() {
  const state = useContext(FiltersContext);
  if (!state) throw new Error("ต้องอยู่ใต้ StaffFiltersProvider");
  return state;
}
