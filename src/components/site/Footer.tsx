import { Link } from "@tanstack/react-router";
import { CONTACT, FOOTER_DISCLOSURE } from "@/data/masterclass";
import { trackOutboundCredibilityClick } from "@/lib/analytics";

export const DISCLAIMER = FOOTER_DISCLOSURE.paragraphs.join(" ");

const ONEPAGEPLAN_INSTAGRAM_URL =
  (import.meta.env["VITE_ONEPAGEPLAN_INSTAGRAM_URL"] as string | undefined)?.trim() || null;

export function Footer({ variant = "default" }: { variant?: "default" | "minimal" }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-4xl space-y-6 px-4 pt-12 pb-28 text-sm text-muted-foreground">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-display text-base font-semibold text-foreground">OnePagePlan.in</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Founded by Milan Dodhia ·{" "}
              <a className="underline hover:text-foreground" href={`mailto:${CONTACT.email}`}>
                {CONTACT.email}
              </a>{" "}
              ·{" "}
              <a className="underline hover:text-foreground" href={CONTACT.phoneHref}>
                {CONTACT.phone}
              </a>
            </p>
          </div>

          {variant === "default" ? (
            <div className="space-y-2">
              <p className="label-caps text-xs font-semibold text-[var(--brass)]">Explore More</p>
              <ul className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm">
                <li>
                  <a
                    href={CONTACT.milanaireUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Milanaire website (opens in a new tab)"
                    onClick={() => trackOutboundCredibilityClick("milanaire", "site_footer")}
                    className="underline underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                  >
                    Milanaire (Separate Advisory Brand) →
                  </a>
                </li>
                <li>
                  <a
                    href={CONTACT.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Milan Dodhia on LinkedIn (opens in a new tab)"
                    onClick={() => trackOutboundCredibilityClick("linkedin", "site_footer")}
                    className="underline underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                  >
                    LinkedIn →
                  </a>
                </li>
                <li>
                  <a
                    href={CONTACT.substackUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="The Milanaire Letter on Substack (opens in a new tab)"
                    onClick={() => trackOutboundCredibilityClick("substack", "site_footer")}
                    className="underline underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                  >
                    The Milanaire Letter →
                  </a>
                </li>
                <li>
                  <a
                    href={CONTACT.milanInstagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Milan on Instagram (personal account @logician_milan, opens in a new tab)"
                    onClick={() => trackOutboundCredibilityClick("milan_instagram", "site_footer")}
                    className="underline underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                  >
                    Milan on Instagram →
                  </a>
                </li>
                {ONEPAGEPLAN_INSTAGRAM_URL ? (
                  <li>
                    <a
                      href={ONEPAGEPLAN_INSTAGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="OnePagePlan on Instagram (official account, opens in a new tab)"
                      onClick={() =>
                        trackOutboundCredibilityClick("onepageplan_instagram", "site_footer")
                      }
                      className="underline underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                    >
                      OnePagePlan on Instagram →
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>
          ) : null}
        </div>

        {/* Educational & Regulatory Disclosure (always visible, minimum 14px high-contrast) */}
        <div
          aria-label="Educational and Regulatory Disclosure"
          className="rounded-xl border border-border bg-card p-5 text-sm leading-relaxed text-foreground/90 space-y-2.5"
        >
          <p className="font-display text-sm font-bold text-foreground">
            {FOOTER_DISCLOSURE.heading}
          </p>
          {FOOTER_DISCLOSURE.paragraphs.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
          <p className="text-muted-foreground">{FOOTER_DISCLOSURE.extraNote}</p>
        </div>

        {/* Site & Legal Links */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          {variant === "default" ? (
            <>
              <Link to="/masterclass" className="underline hover:text-foreground">
                Masterclass
              </Link>
              <Link to="/financial-literacy" className="underline hover:text-foreground">
                Financial Literacy
              </Link>
              <Link to="/diy-money-management" className="underline hover:text-foreground">
                DIY Money Management
              </Link>
              <Link to="/money-management-basics" className="underline hover:text-foreground">
                Money Management Basics
              </Link>
              <Link to="/about-milan" className="underline hover:text-foreground">
                Meet Milan Dodhia
              </Link>
              <Link to="/blog" className="underline hover:text-foreground">
                Blog
              </Link>
            </>
          ) : null}
          <Link to="/privacy" className="underline hover:text-foreground">
            Privacy Policy
          </Link>
          <Link to="/terms" className="underline hover:text-foreground">
            Terms &amp; Conditions
          </Link>
          <Link to="/refund-policy" className="underline hover:text-foreground">
            Refund Policy
          </Link>
          <Link to="/shipping-policy" className="underline hover:text-foreground">
            Shipping Policy
          </Link>
          <Link to="/contact" className="underline hover:text-foreground">
            Contact Us
          </Link>
          <span className="text-muted-foreground">
            © {year} {CONTACT.operatingEntity}
          </span>
        </div>
      </div>
    </footer>
  );
}
