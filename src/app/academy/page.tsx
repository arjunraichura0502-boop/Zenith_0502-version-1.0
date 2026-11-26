import { LearningHub } from "@/components/sections/learning-hub";
import { PageShell } from "@/components/layout/page-shell";

export const metadata = { title: "Academy | ZENITH" };

export default function AcademyPage() {
  return (
    <PageShell>
      <LearningHub />
    </PageShell>
  );
}
