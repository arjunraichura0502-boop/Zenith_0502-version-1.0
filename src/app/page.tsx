import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { Manifesto } from "@/components/sections/manifesto";
import { EcosystemStudio } from "@/components/sections/ecosystem-studio";
import { LearningHub } from "@/components/sections/learning-hub";
import { FeedbackSection } from "@/components/sections/feedback-section";
import { ContactSection } from "@/components/sections/contact-section";
import { BrandExplorerModal } from "@/components/modals/brand-explorer-modal";
import { ProfileDrawer } from "@/components/modals/profile-drawer";
import { UpdatesDrawer } from "@/components/modals/updates-drawer";
import { CompanionSystem } from "@/components/companion/companion-system";

export default function Home() {
  return (
    <div className="zenith-ambient-background flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col">
        <Hero />
        <Manifesto />
        <EcosystemStudio />
        <LearningHub />
        <FeedbackSection />
        <ContactSection />
      </main>
      <Footer />
      <BrandExplorerModal />
      <ProfileDrawer />
      <UpdatesDrawer />
      <CompanionSystem />
    </div>
  );
}
