import { EcosystemStudio } from "@/components/sections/ecosystem-studio";
import { Manifesto } from "@/components/sections/manifesto";
import { PageShell } from "@/components/layout/page-shell";

export const metadata = { title: "Discover | ZENITH" };

export default function DiscoverPage() {
  return (
    <PageShell>
      <Manifesto />
      <EcosystemStudio />
    </PageShell>
  );
}
