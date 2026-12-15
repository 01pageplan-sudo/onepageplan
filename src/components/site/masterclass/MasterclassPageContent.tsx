import { useEffect } from "react";

import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { StickyBar } from "@/components/site/StickyBar";
import { Testimonials } from "@/components/site/Testimonials";
import { RegistrationProvider } from "@/components/site/registration-context";
import {
  EarlyCredibilitySection,
  FaqSection,
  FinalCtaSection,
  HeroSection,
  HomepageBlogSection,
  LearningOutcomesSection,
  PresenterDetailSection,
  ProblemSection,
  SectionRule,
  SessionDetailsSection,
  WhoShouldAttendSection,
  WorksheetPreviewSection,
} from "@/components/site/masterclass/MasterclassSections";
import { trackEvent } from "@/lib/analytics";
import {
  buildEducationalEventSchema,
  buildFaqSchema,
  buildOrganizationSchema,
  buildPersonSchema,
} from "@/lib/seo";
import { sessionDateISO } from "@/lib/session";

export function MasterclassPageContent({ variant }: { variant: "homepage" | "ads" }) {
  const isAds = variant === "ads";

  useEffect(() => {
    trackEvent("masterclass_page_view", {
      landing_page_variant: variant,
      session_id: sessionDateISO(),
    });
  }, [variant]);

  const jsonLd = [
    buildOrganizationSchema(),
    buildPersonSchema(),
    buildEducationalEventSchema(),
    buildFaqSchema(),
  ];

  return (
    <RegistrationProvider variant={variant}>
      <div className="min-h-screen overflow-x-clip bg-background text-foreground selection:bg-[var(--brass)]/20 selection:text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <Header variant={isAds ? "minimal" : "default"} />

        <main className="overflow-x-clip pt-16 sm:pt-20">
          <HeroSection />
          <SectionRule />
          <EarlyCredibilitySection />
          <SectionRule />
          <ProblemSection />
          <SectionRule />
          <WorksheetPreviewSection />
          <SectionRule />
          <LearningOutcomesSection />
          <SectionRule />
          <WhoShouldAttendSection />
          {/* Participant videos kept separate from SEBI disclosure and excluded on /masterclass until verified */}
          <Testimonials variant={variant} />
          <SectionRule />
          <PresenterDetailSection showAdvisoryLink={!isAds} />
          <SectionRule />
          <SessionDetailsSection />
          {!isAds ? (
            <>
              <SectionRule />
              <HomepageBlogSection />
            </>
          ) : null}
          <SectionRule />
          <FaqSection />
          <FinalCtaSection />
        </main>

        <Footer variant={isAds ? "minimal" : "default"} />
        <StickyBar />
      </div>
    </RegistrationProvider>
  );
}
