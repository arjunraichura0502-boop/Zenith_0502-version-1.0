import { ContactSection } from "@/components/sections/contact-section";
import { PageShell } from "@/components/layout/page-shell";

export const metadata = { title: "Contact | ZENITH" };

export default function ContactPage() {
  return (
    <PageShell>
      <ContactSection />
    </PageShell>
  );
}
