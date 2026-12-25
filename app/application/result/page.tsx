import type { Metadata } from "next";
import { DraftPage } from "@/components/application/draft-page";
import { ResultView } from "@/components/application/result-view";

export const metadata: Metadata = { title: "ประกาศผล" };

export default function ResultPage() {
  return (
    <DraftPage title="ประกาศผล" isConnected>
      <ResultView />
    </DraftPage>
  );
}
