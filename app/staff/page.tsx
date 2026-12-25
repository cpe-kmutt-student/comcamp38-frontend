import { StaffPage } from "@/components/staff/staff-page";
import { StatsView } from "@/components/staff/stats-view";

export default function StaffHomePage() {
  return (
    <StaffPage title="ภาพรวม" roles={["staff", "regis", "academic"]}>
      <StatsView />
    </StaffPage>
  );
}
