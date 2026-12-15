import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { CompactCountdown } from "./Countdown";
import { useRegistration } from "./registration-context";

export function StickyBar() {
  const { open, isOpen } = useRegistration();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Hide sticky bar when mobile keyboard opens or a form field is focused
  useEffect(() => {
    const vv = window.visualViewport;
    const onResize = () => {
      if (!vv) return;
      const heightDiff = window.innerHeight - vv.height;
      setKeyboardOpen(heightDiff > 140);
    };

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") {
        setKeyboardOpen(true);
      }
    };

    const onFocusOut = () => {
      setTimeout(() => {
        const active = document.activeElement?.tagName.toLowerCase();
        if (active !== "input" && active !== "textarea" && active !== "select") {
          setKeyboardOpen(false);
        }
      }, 150);
    };

    vv?.addEventListener("resize", onResize);
    window.addEventListener("focusin", onFocusIn);
    window.addEventListener("focusout", onFocusOut);
    return () => {
      vv?.removeEventListener("resize", onResize);
      window.removeEventListener("focusin", onFocusIn);
      window.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  if (dismissed || isOpen || keyboardOpen) return null;

  return (
    <div
      role="region"
      aria-label="Quick registration bar"
      className={`fixed bottom-0 left-0 z-30 w-full border-t border-border bg-background/95 backdrop-blur-sm shadow-[0_-2px_12px_rgba(43,43,40,0.08)] transition-transform duration-300 ${
        visible ? "translate-y-0" : "translate-y-full pointer-events-none"
      }`}
    >
      <div className="mx-auto flex max-w-4xl items-center gap-2.5 px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] sm:gap-3">
        <div className="flex min-w-0 flex-1 flex-col leading-tight sm:flex-row sm:items-center sm:gap-2">
          <span className="truncate text-[11px] font-semibold uppercase tracking-wider text-[var(--brass)] sm:hidden">
            Free Live Session
          </span>
          <div className="truncate text-foreground">
            <CompactCountdown />
          </div>
        </div>
        <Button
          onClick={() => open("sticky_bar")}
          className="h-10 shrink-0 bg-primary px-4 text-xs sm:text-sm font-semibold text-primary-foreground hover:bg-[var(--highlight)] transition-colors"
        >
          Reserve My Free Seat
        </Button>
        <button
          type="button"
          aria-label="Hide registration bar"
          onClick={() => setDismissed(true)}
          className="shrink-0 rounded-md p-2 text-muted-foreground hover:text-foreground"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
