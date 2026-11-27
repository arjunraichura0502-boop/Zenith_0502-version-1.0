import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";
import { BrandExplorerModal } from "@/components/modals/brand-explorer-modal";
import { ProfileDrawer } from "@/components/modals/profile-drawer";
import { UpdatesDrawer } from "@/components/modals/updates-drawer";
import { CompanionSystem } from "@/components/companion/companion-system";

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="zenith-ambient-background flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col pt-16">{children}</main>
      <Footer />
      <BrandExplorerModal />
      <ProfileDrawer />
      <UpdatesDrawer />
      <CompanionSystem />
    </div>
  );
}
