import { createFileRoute } from "@tanstack/react-router";
import { CheckoutView } from "@/components/commerce/CheckoutView";

export const Route = createFileRoute("/checkout/diamond")({
  head: () => ({
    meta: [
      { title: "Checkout: Diamond: The Family Money Council | OnePagePlan" },
      {
        name: "description",
        content:
          "Bring your entire family together around shared financial values, responsibilities and long-term goals. Get lifetime access to 10 advanced courses, structured quarterly reviews and live Council sessions with Milan, covering family finances, succession planning, wealth transfer and intergenerational financial education.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CheckoutDiamondPage,
});

function CheckoutDiamondPage() {
  return <CheckoutView product="diamond" isUpgrade={false} pagePath="/checkout/diamond" />;
}
