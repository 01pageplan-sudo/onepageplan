import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

import { BrandLogo } from "@/components/site/BrandImage";
import { Button } from "@/components/ui/button";
import { useRegistration } from "./registration-context";

export function Wordmark({ withByline = true }: { withByline?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <BrandLogo />
      <span className="flex flex-col leading-none">
        <span className="font-display text-sm sm:text-base font-semibold tracking-tight text-foreground">
          OnePagePlan
        </span>
        {withByline ? (
          <span className="label-caps mt-0.5 text-[9px] sm:text-[10px] tracking-wider text-muted-foreground whitespace-nowrap">
            Founded by Milan Dodhia
          </span>
        ) : null}
      </span>
    </span>
  );
}

export function BackToHome() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-1 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
    >
      ← Back to home
    </Link>
  );
}

const NAV_LINKS = [
  { label: "Masterclass", to: "/masterclass" as const },
  { label: "Worksheet", to: "/masterclass/worksheet" as const },
  { label: "About Milan", to: "/about-milan" as const },
  { label: "Learn", to: "/financial-literacy" as const },
  { label: "Blog", to: "/blog" as const },
];

export function Header({
  variant = "default",
  showCta = true,
}: {
  variant?: "default" | "minimal";
  showCta?: boolean;
}) {
  const { open } = useRegistration();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-40 transition-colors duration-200 ${
        scrolled || menuOpen
          ? "border-b border-border bg-background/95 backdrop-blur-sm"
          : "border-b border-transparent bg-background/90 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3">
        <Link
          to={variant === "minimal" ? "/masterclass" : "/"}
          className="shrink-0"
          aria-label="OnePagePlan Home"
        >
          <Wordmark />
        </Link>

        {variant === "default" ? (
          <nav aria-label="Primary navigation" className="hidden items-center gap-5 lg:flex">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        ) : null}

        <div className="flex items-center gap-2 shrink-0">
          {showCta ? (
            <Button
              onClick={() => open(variant === "minimal" ? "header_minimal" : "header")}
              className="h-auto bg-primary px-3 py-2 text-xs sm:px-4 sm:py-2 sm:text-sm font-semibold text-primary-foreground hover:bg-[var(--highlight)] transition-colors"
              size="sm"
            >
              <span className="sm:hidden">Reserve Free Seat</span>
              <span className="hidden sm:inline">Reserve My Free Seat</span>
            </Button>
          ) : null}

          {variant === "default" ? (
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-foreground lg:hidden"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          ) : null}
        </div>
      </div>

      {variant === "default" && menuOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-border bg-background px-4 py-3 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-md px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
