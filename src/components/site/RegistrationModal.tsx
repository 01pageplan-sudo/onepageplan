import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { RegistrationForm } from "@/components/site/RegistrationForm";

export function RegistrationModal({
  open,
  onOpenChange,
  landingPageVariant = "homepage",
  ctaLocation = "unknown",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  landingPageVariant?: "homepage" | "ads" | "sitelink" | "confirmation" | "blog";
  ctaLocation?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] w-[calc(100%-1.5rem)] max-w-[460px] overflow-y-auto border-border bg-background p-5 sm:p-6">
        <DialogTitle className="sr-only">Reserve Your Free Seat</DialogTitle>
        <DialogDescription className="sr-only">
          Free live Money Reality Masterclass registration form.
        </DialogDescription>
        <RegistrationForm
          variant="modal"
          landingPageVariant={landingPageVariant}
          ctaLocation={ctaLocation}
          onSuccess={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
