import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { WelcomeSection } from "@/components/sections/welcome-section";
import { AboutSection } from "@/components/sections/about-section";
import { PortfolioSection } from "@/components/sections/portfolio-section";
import { ServicesSection } from "@/components/sections/services-section";
import { AcademySection } from "@/components/sections/academy-section";
import { MarketSection } from "@/components/sections/market-section";
import { CommunitySection } from "@/components/sections/community-section";
import { IntelligenceSection } from "@/components/sections/intelligence-section";
import { JournalSection } from "@/components/sections/journal-section";
import { MediaSection } from "@/components/sections/media-section";
import { ContactSection } from "@/components/sections/contact-section";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col">
        <Hero />
        <WelcomeSection />
        <AboutSection />
        <PortfolioSection />
        <ServicesSection />
        <AcademySection />
        <MarketSection />
        <CommunitySection />
        <IntelligenceSection />
        <JournalSection />
        <MediaSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
