import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/CheckoutView";
import { ru } from "@/content/ru";

export const metadata: Metadata = {
  title: ru.meta.checkout,
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <div className="wrap min-h-[70dvh] pb-28 pt-12 md:pt-20">
      <h1 className="text-[clamp(2.8rem,7.6vw,7rem)] leading-none">
        {ru.checkout.titleA} <em>{ru.checkout.titleB}</em>
      </h1>
      <CheckoutView />
    </div>
  );
}
