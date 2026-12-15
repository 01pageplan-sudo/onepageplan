/* REVIEW REQUIRED BEFORE LAUNCH. Standard template, not legal advice. */
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { Footer } from "@/components/site/Footer";
import { BackToHome, Wordmark } from "@/components/site/Header";
import { formatLongDate } from "@/lib/session";
import { getLegalPolicyFn } from "@/lib/commerce/checkout.server";

const TITLE = "Privacy Policy | OnePagePlan";
const DESCRIPTION =
  "How OnePagePlan collects, uses and protects the name, email, optional WhatsApp number and attribution details you share when you register.";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "article" },
      { property: "og:url", content: "https://www.onepageplan.in/privacy" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://www.onepageplan.in/privacy" }],
  }),
  component: PrivacyPage,
});

function LegalShell({ title, children }: { title: string; children: React.ReactNode }) {
  const [updated, setUpdated] = useState("");
  const [customMarkdown, setCustomMarkdown] = useState<string | null>(null);

  useEffect(() => {
    setUpdated(formatLongDate());
    void getLegalPolicyFn({ data: { policy: "privacy" } }).then((res) => {
      if (res.customMarkdown) setCustomMarkdown(res.customMarkdown);
    });
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-4">
          <Wordmark />
          <BackToHome />
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="text-[clamp(1.75rem,4.5vw,2.5rem)] leading-tight">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {updated ? `Last updated ${updated}.` : null}
        </p>
        {customMarkdown ? (
          <div className="mt-8 space-y-6 text-sm leading-relaxed text-foreground whitespace-pre-wrap">
            {customMarkdown}
          </div>
        ) : (
          <div className="mt-8 space-y-8 text-sm leading-relaxed text-muted-foreground">
            {children}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

function Block({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-base font-semibold text-foreground">{heading}</h2>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  );
}

function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy">
      <p>
        This policy explains how Manrrs Wellness LLP, which operates OnePagePlan.in (founded by
        Milan Dodhia), handles the information you share with us. If you have a question about
        anything here, write to connect@onepageplan.in.
      </p>

      <Block heading="What we collect">
        <p>
          When you register for a Masterclass, we collect your name, your email address, and your
          mobile number if you choose to receive WhatsApp reminders.
        </p>
        <p>
          After registration, you may optionally choose a topic you would like to understand during
          the session or submit a question for the live Q&amp;A. We do not collect personal
          financial balances, bank statements or account numbers through the website or the One-Page
          Money Reality Sheet.
        </p>
        <p>
          We also record limited non-personal attribution values that arrive with your visit, such
          as campaign parameters (UTM tags), Google click identifiers (where present), referring
          domain, landing page path, and your IP address strictly to prevent form abuse.
        </p>
      </Block>

      <Block heading="Why we collect it">
        <p>
          To send you confirmation, joining links and reminders for the session you registered for,
          to run the live session and answer questions, to understand which educational channels
          bring participants to OnePagePlan, and to administer paid educational programme enrolments
          if you choose to enrol.
        </p>
      </Block>

      <Block heading="Lawful basis and consent">
        <p>
          We rely on your consent. You provide consent by submitting the registration form and
          explicitly ticking the applicable consent checkboxes. You can withdraw consent at any
          time.
        </p>
      </Block>

      <Block heading="WhatsApp communication preference and consent">
        <p>
          On the Masterclass registration form, you can choose between{" "}
          <strong className="text-foreground">Email and WhatsApp</strong> (our preferred option for
          joining links and reminders) or <strong className="text-foreground">Email only</strong>.
        </p>
        <p>
          WhatsApp consent is only recorded when you explicitly tick the affirmative confirmation
          box agreeing to receive Masterclass joining links and session reminders on WhatsApp. An
          untouched default preference alone is not treated as consent, and unrelated promotional
          messages are not preselected. We record the timestamp, source and wording version of your
          confirmation.
        </p>
        <p>
          To stop WhatsApp messages, reply STOP to any WhatsApp message we send you. That ends
          WhatsApp messaging from us. You may still receive email until you unsubscribe from email
          separately.
        </p>
      </Block>

      <Block heading="Active measurement and advertising integrations">
        <p>
          We keep third-party advertising scripts minimal. We currently use Google Ads conversion
          measurement (with a non-personal registration identifier for deduplication) and essential
          technical performance monitoring to understand registrations and keep the site reliable.
        </p>
        <p>
          ChatGPT / OpenAI advertising pixels, Hotjar session recordings, and the Meta advertising
          pixel are disabled by default on this website. (Note: our operational WhatsApp Business
          Cloud API messaging is separate from Meta advertising tracking and is used solely for
          consented session communications.)
        </p>
        <p>
          We never transmit your name, email address, phone number, financial details, or optional
          learning-interest questionnaire responses to Google Ads or any advertising platform.
        </p>
      </Block>

      <Block heading="Who else processes your data">
        <p>
          We use trusted service providers who receive only what is needed to perform their task:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Our email delivery provider (Resend), to send confirmations and reminders.</li>
          <li>
            Meta WhatsApp Cloud API, strictly to deliver consented WhatsApp joining links and
            reminders.
          </li>
          <li>
            Our webinar platform (webinar.gg), to admit you to the live room and track attendance.
          </li>
          <li>
            Our hosting and database providers, to store registration and enrolment records
            securely.
          </li>
          <li>Our payment gateway (Razorpay), when you choose to enrol in a paid programme.</li>
          <li>Google Ads measurement, strictly using non-personal conversion identifiers.</li>
        </ul>
        <p>We do not sell your data and we do not rent your contact details to anyone.</p>
      </Block>

      <Block heading="Cookies and retention">
        <p>
          This website uses local browser storage and essential cookies to preserve non-personal
          campaign attribution during your visit and prevent duplicate conversion counts. You can
          clear or block cookies and browser storage in your browser settings at any time without
          losing access to the session.
        </p>
        <p>
          We keep registration records only for as long as needed to run the programme and satisfy
          legal, accounting or record-keeping obligations. Unnecessary advertising identifiers are
          not retained indefinitely.
        </p>
      </Block>

      <Block heading="Your rights">
        <p>
          You can ask us for a copy of the personal data we hold about you, request correction or
          deletion, withdraw consent, or object to a particular use by writing to
          connect@onepageplan.in. Access to internal reporting is restricted to authorised
          administrators.
        </p>
      </Block>

      <Block heading="Children">
        <p>
          The programme is intended for adults. We do not knowingly collect data from anyone under
          eighteen.
        </p>
      </Block>

      <Block heading="Changes and contact">
        <p>
          If this policy changes we will update the date at the top of this page. For any privacy
          enquiry, write to connect@onepageplan.in.
        </p>
      </Block>
    </LegalShell>
  );
}
