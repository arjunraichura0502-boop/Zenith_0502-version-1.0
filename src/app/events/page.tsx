import { PageShell } from "@/components/layout/page-shell";
import { EventsSection } from "@/components/sections/events-section";
import { fetchEvents } from "@/lib/content-data";

export const metadata = { title: "Events | ZENITH" };

export const revalidate = 3600;

export default async function EventsPage() {
  const events = await fetchEvents();

  return (
    <PageShell>
      <EventsSection initialEvents={events} />
    </PageShell>
  );
}
