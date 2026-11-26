import { FeedbackSection } from "@/components/sections/feedback-section";
import { PageShell } from "@/components/layout/page-shell";

export const metadata = { title: "Feedback | ZENITH" };

export default function FeedbackPage() {
  return (
    <PageShell>
      <FeedbackSection />
    </PageShell>
  );
}
