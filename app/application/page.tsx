import { Overview } from "@/components/application/overview";
import { AccountPanel } from "@/components/auth/account-panel";
import { PageMain } from "@/components/motion/page-main";

export default function ApplicationPage() {
  return (
    <PageMain className="max-w-2xl space-y-8 py-12">
      <h1 className="text-2xl font-semibold">ใบสมัคร</h1>
      <AccountPanel />
      <Overview />
    </PageMain>
  );
}
