import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Calendar, CheckCircle2, FileSpreadsheet, ExternalLink, Sparkles } from "lucide-react";
import { Wordmark } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { Button } from "@/components/ui/button";

const TITLE = "Masterclass Overview & Learning Resources | OnePagePlan";
const DESCRIPTION =
  "Practical guidance on The Money Reality Masterclass, live session framework access and optional structured learning through Silver: The Calm Money System.";

export const Route = createFileRoute("/resources")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { name: "robots", content: "noindex, follow" },
    ],
  }),
  component: ResourcesPage,
});

function ResourcesPage() {
  const googleSheetUrl = (
    (import.meta.env["VITE_GOOGLE_SHEET_CALCULATOR_URL"] as string | undefined) || ""
  ).trim();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between">
      <div>
        <header className="border-b border-border bg-card/60 backdrop-blur-sm sticky top-0 z-20">
          <div className="mx-auto max-w-5xl px-4 py-4 flex items-center justify-between">
            <Wordmark />
            <a
              href="/"
              className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4"
            >
              ← Back to Overview
            </a>
          </div>
        </header>

        <main className="mx-auto max-w-4xl px-4 py-12 space-y-10">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Masterclass Information</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              Your Masterclass Learning Resources
            </h1>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
              The One-Page Money Reality Sheet is shared exclusively through a separate link during
              the live Masterclass. It is not available for public download from this website.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-6 flex flex-col justify-between shadow-xs">
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--brass)]">
                    Available During the Live Session
                  </span>
                  <h2 className="text-base font-bold text-foreground mt-1">
                    One-Page Money Reality Sheet
                  </h2>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                    Join Milan live on Thursday at 9:00 PM IST to walk through the one-page
                    framework and receive the exclusive session link privately during the webinar.
                  </p>
                </div>
              </div>
              <div className="pt-6">
                <Button asChild className="w-full text-xs" variant="default">
                  <a href="/masterclass/register">
                    Reserve My Free Seat
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </a>
                </Button>
              </div>
            </div>

            {googleSheetUrl ? (
              <div className="rounded-xl border border-border bg-card p-6 flex flex-col justify-between shadow-xs">
                <div className="space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                    <FileSpreadsheet className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                      Google Sheet Calculator
                    </span>
                    <h2 className="text-base font-bold text-foreground mt-1">
                      Real Return &amp; Tax Drag Calculator
                    </h2>
                    <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                      Make a private copy to explore real purchasing power after taxes and
                      inflation for general educational understanding.
                    </p>
                  </div>
                </div>
                <div className="pt-6">
                  <Button
                    asChild
                    className="w-full text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <a href={googleSheetUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                      Make a Copy (Google Sheet)
                    </a>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-card p-6 flex flex-col justify-between shadow-xs">
                <div className="space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <FileSpreadsheet className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--brass)]">
                      Structured Course Members
                    </span>
                    <h2 className="text-base font-bold text-foreground mt-1">
                      Existing Programme Resources
                    </h2>
                    <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                      Enrolled Silver, Gold and Diamond members can access their programme modules
                      and learning tools directly inside the member course portal.
                    </p>
                  </div>
                </div>
                <div className="pt-6">
                  <Button asChild className="w-full text-xs" variant="outline">
                    <a href="/course">
                      Open Course Portal
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                    </a>
                  </Button>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-primary/25 bg-card p-6 md:p-8 shadow-xs space-y-5">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                <Calendar className="h-3.5 w-3.5" />
                Optional Structured Financial Education
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-foreground">
                Silver: The Calm Money System
              </h2>
            </div>

            <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">
              Participants who want deeper guided DIY implementation after the free Masterclass can
              explore Silver: The Calm Money System. Enrolment is entirely optional.
            </p>

            <div className="grid gap-3 sm:grid-cols-2 text-xs text-foreground/90">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>Lifetime curriculum access and guided learning missions</span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>Educational frameworks for cash flow, protection and continuity</span>
              </div>
            </div>

            <div className="pt-1">
              <Button asChild size="lg" className="w-full sm:w-auto font-semibold">
                <a href="/course">
                  Explore Curriculum
                  <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>
        </main>
      </div>

      <Footer variant="minimal" />
    </div>
  );
}
