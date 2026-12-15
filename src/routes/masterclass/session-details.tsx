import { createFileRoute } from "@tanstack/react-router";
import { Calendar, Mail, MessageSquare, NotebookPen } from "lucide-react";

import { SubpageShell } from "@/components/site/masterclass/SubpageShell";
import {
  FinalCtaSection,
  SessionDetailsSection,
} from "@/components/site/masterclass/MasterclassSections";
import { SITE_URL } from "@/data/masterclass";
import { buildEducationalEventSchema } from "@/lib/seo";

const TITLE = "Session Date & Details | Money Reality Masterclass | OnePagePlan";
const DESCRIPTION =
  "View the upcoming live Money Reality Masterclass date, 9:00 PM IST timing, 90-minute format, language, live Q&A details and joining process.";
const CANONICAL = `${SITE_URL}/masterclass/session-details`;

export const Route = createFileRoute("/masterclass/session-details")({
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
  component: SessionDetailsPage,
});

const LOGISTICS = [
  {
    icon: Mail,
    title: "Joining Details by Email",
    text: "Right after registering, you receive a confirmation email containing your private webinar room link and a Google Calendar button.",
  },
  {
    icon: MessageSquare,
    title: "Optional WhatsApp Reminders",
    text: "If you choose to opt in during registration, you also receive helpful session reminders on WhatsApp before we go live.",
  },
  {
    icon: NotebookPen,
    title: "What to Keep Ready",
    text: "A pen, a notepad, and a quiet 90-minute window. The One-Page Money Reality Sheet link is shared during the live session. No financial documents are requested online.",
  },
  {
    icon: Calendar,
    title: "Live Format Only",
    text: "The session runs live every Thursday at 9:00 PM IST in English. Because it is interactive, recordings are not provided.",
  },
];

function SessionDetailsPage() {
  return (
    <SubpageShell
      footerVariant="minimal"
      crumbs={[
        { label: "Home", to: "/" },
        { label: "Masterclass", to: "/masterclass" },
        { label: "Session Details" },
      ]}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildEducationalEventSchema()) }}
      />

      <section className="mx-auto max-w-4xl px-4 pt-4 pb-2 text-center">
        <p className="label-caps text-xs text-[var(--brass)]">Date, Timing &amp; Format</p>
        <h1 className="mx-auto mt-2 max-w-2xl font-display text-[clamp(1.85rem,4.8vw,3rem)] font-bold leading-tight text-foreground">
          Masterclass Date and Session Details
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Check the upcoming session schedule below and reserve your free seat for our next live
          online session in English.
        </p>
      </section>

      <SessionDetailsSection />

      <section className="mx-auto max-w-4xl px-4 pb-14">
        <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
          How Joining Works
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {LOGISTICS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-border bg-card p-5 shadow-xs"
              >
                <Icon size={18} className="text-[var(--brass)]" />
                <h3 className="mt-3 font-display text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <FinalCtaSection />
    </SubpageShell>
  );
}
