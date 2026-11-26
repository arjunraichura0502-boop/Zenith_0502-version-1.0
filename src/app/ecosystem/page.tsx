import { EcosystemStudio } from "@/components/sections/ecosystem-studio";
import { PageShell } from "@/components/layout/page-shell";

export const metadata = { title: "Ecosystem | ZENITH" };

export default function EcosystemPage() {
  return (
    <PageShell>
      <EcosystemStudio />
    </PageShell>
  );
}
