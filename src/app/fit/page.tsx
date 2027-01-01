import type { Metadata } from "next";
import { FitRoom } from "@/components/fit/FitRoom";
import { ru } from "@/content/ru";

export const metadata: Metadata = {
  title: ru.meta.fit,
  description: ru.meta.fitDescription,
  alternates: { canonical: "/fit" },
};

export default function FitPage() {
  return <FitRoom />;
}
