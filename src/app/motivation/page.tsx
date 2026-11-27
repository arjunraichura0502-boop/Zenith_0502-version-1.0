import { PageShell } from "@/components/layout/page-shell";
import { QuotesSection } from "@/components/sections/quotes-section";
import { fetchQuotes } from "@/lib/content-data";

export const metadata = { title: "Motivation | ZENITH" };

export const revalidate = 3600;

export default async function MotivationPage() {
  const quotes = await fetchQuotes();

  return (
    <PageShell>
      <QuotesSection initialQuotes={quotes} />
    </PageShell>
  );
}
