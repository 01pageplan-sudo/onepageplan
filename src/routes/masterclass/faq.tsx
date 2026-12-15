import { createFileRoute } from "@tanstack/react-router";

import { SubpageShell } from "@/components/site/masterclass/SubpageShell";
import { FaqSection, FinalCtaSection } from "@/components/site/masterclass/MasterclassSections";
import { SITE_URL } from "@/data/masterclass";
import { buildFaqSchema } from "@/lib/seo";

const TITLE = "Masterclass FAQs | Money Reality Masterclass | OnePagePlan";
const DESCRIPTION =
  "Find clear answers about the free Money Reality Masterclass, schedule, worksheet, live Q&A, recordings and regulatory separation disclosure.";
const CANONICAL = `${SITE_URL}/masterclass/faq`;

export const Route = createFileRoute("/masterclass/faq")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: CANONICAL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "index, follow" },
    ],
    links: [{ rel: "canonical", href: CANONICAL }],
  }),
  component: MasterclassFaqPage,
});

function MasterclassFaqPage() {
  return (
    <SubpageShell
      footerVariant="minimal"
      crumbs={[
        { label: "Home", to: "/" },
        { label: "Masterclass", to: "/masterclass" },
        { label: "FAQs" },
      ]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqSchema()) }}
      />

      <section className="mx-auto max-w-3xl px-4 pt-4 pb-2 text-center">
        <p className="label-caps text-xs text-[var(--brass)]">Before You Join</p>
        <h1 className="mt-2 font-display text-[clamp(1.85rem,4.8vw,3rem)] font-bold leading-tight text-foreground">
          Frequently Asked Questions
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Straightforward answers on how the free live Money Reality Masterclass works, the live
          worksheet walkthrough, and how OnePagePlan separates financial education from investment
          advisory.
        </p>
      </section>

      <FaqSection />

      <FinalCtaSection />
    </SubpageShell>
  );
}
