import { createFileRoute } from "@tanstack/react-router";
import { CheckoutView } from "@/components/commerce/CheckoutView";

export const Route = createFileRoute("/checkout/gold")({
  head: () => ({
    meta: [
      { title: "Checkout: Gold: The Wealth Decision System | OnePagePlan" },
      {
        name: "description",
        content:
          "Deepen your financial knowledge and develop the skills to independently evaluate investments, assess risks, manage debt and understand taxation. Get lifetime access to 12 in-depth courses with 57 focused lessons, practical frameworks and exercises to apply to your own finances.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CheckoutGoldPage,
});

function CheckoutGoldPage() {
  return <CheckoutView product="gold" isUpgrade={false} pagePath="/checkout/gold" />;
}
