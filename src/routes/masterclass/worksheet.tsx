import { createFileRoute } from "@tanstack/react-router";
import { Calendar, FileCheck2, Lock } from "lucide-react";

import { SubpageShell } from "@/components/site/masterclass/SubpageShell";
import {
  FinalCtaSection,
  WorksheetPreviewSection,
} from "@/components/site/masterclass/MasterclassSections";
import { SITE_URL } from "@/data/masterclass";

const TITLE = "Money Reality Worksheet Framework | OnePagePlan";
const DESCRIPTION =
  "Explore the One-Page Money Reality Sheet framework introduced during the free live Masterclass. The worksheet link is shared during the live session.";
const CANONICAL = `${SITE_URL}/masterclass/worksheet`;

export const Route = createFileRoute("/masterclass/worksheet")({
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
  component: WorksheetPage,
});

function WorksheetPage() {
  return (
    <SubpageShell
      footerVariant="minimal"
      crumbs={[
        { label: "Home", to: "/" },
        { label: "Masterclass", to: "/masterclass" },
        { label: "Money Reality Worksheet" },
      ]}
    >
      <section className="mx-auto max-w-4xl px-4 pt-4 pb-2">
        <p className="label-caps text-xs text-[var(--brass)]">Live Session Framework</p>
        <h1 className="mt-2 font-display text-[clamp(1.85rem,4.8vw,3rem)] font-bold leading-tight text-foreground">
          The One-Page Money Reality Sheet
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          A calm one-page framework designed to help households bring scattered financial
          information together. Milan introduces the sheet and shares the exclusive link during the
          live Masterclass.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-4">
            <Calendar size={18} className="text-[var(--brass)]" />
            <p className="mt-2 font-display text-sm font-bold text-foreground">Shared Live</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              The worksheet access link is shared exclusively during the live session.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <Lock size={18} className="text-[var(--brass)]" />
            <p className="mt-2 font-display text-sm font-bold text-foreground">Private by Design</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Complete it privately on your own. Nothing is collected or stored on our server.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <FileCheck2 size={18} className="text-[var(--brass)]" />
            <p className="mt-2 font-display text-sm font-bold text-foreground">Simple Overview</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Connects cash flow, existing assets, protection and open household questions.
            </p>
          </div>
        </div>
      </section>

      <WorksheetPreviewSection />

      <section className="mx-auto max-w-4xl px-4 pb-14">
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-foreground sm:text-2xl">
            How to Get the Most From the Live Walkthrough
          </h2>
          <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <li>Attend the live Masterclass on Thursday at 9:00 PM IST.</li>
            <li>Keep a pen and notepad nearby to jot down your own questions privately.</li>
            <li>
              Receive the exclusive worksheet link shared directly by Milan during the session.
            </li>
            <li>Use the framework afterward at your own pace with your family.</li>
          </ol>
        </div>
      </section>

      <FinalCtaSection />
    </SubpageShell>
  );
}
