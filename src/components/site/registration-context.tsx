import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { RegistrationModal } from "./RegistrationModal";
import { trackEvent } from "@/lib/analytics";
import { captureAttribution } from "@/lib/attribution";
import { sessionDateISO } from "@/lib/session";

type LandingVariant = "homepage" | "ads" | "sitelink" | "confirmation" | "blog";

type Ctx = {
  open: (ctaLocation?: string) => void;
  isOpen: boolean;
  variant: LandingVariant;
};

const RegistrationContext = createContext<Ctx>({
  open: () => {},
  isOpen: false,
  variant: "homepage",
});

export function useRegistration() {
  return useContext(RegistrationContext);
}

export function RegistrationProvider({
  children,
  variant = "homepage",
}: {
  children: ReactNode;
  variant?: LandingVariant;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [ctaLocation, setCtaLocation] = useState("page");

  // Capture attribution on mount across every route wrapped by RegistrationProvider
  useEffect(() => {
    captureAttribution();
  }, []);

  const open = useCallback(
    (location = "cta_button") => {
      setCtaLocation(location);
      trackEvent("registration_cta_click", {
        cta_location: location,
        landing_page_variant: variant,
        session_id: sessionDateISO(),
      });
      setIsOpen(true);
    },
    [variant],
  );

  const value = useMemo(() => ({ open, isOpen, variant }), [open, isOpen, variant]);

  return (
    <RegistrationContext.Provider value={value}>
      {children}
      <RegistrationModal
        open={isOpen}
        onOpenChange={setIsOpen}
        landingPageVariant={variant}
        ctaLocation={ctaLocation}
      />
    </RegistrationContext.Provider>
  );
}
