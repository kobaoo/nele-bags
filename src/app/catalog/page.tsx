import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogView } from "@/components/catalog/CatalogView";
import { RevealLines } from "@/components/ui/Reveal";
import { ru } from "@/content/ru";

export const metadata: Metadata = {
  title: ru.meta.catalog,
  description: ru.meta.catalogDescription,
  alternates: { canonical: "/catalog" },
};

export default function CatalogPage() {
  return (
    <div className="wrap pb-28 pt-12 md:pt-20">
      <RevealLines
        as="h1"
        className="mb-12 text-[clamp(2.8rem,7.6vw,7rem)] leading-none"
        lines={[
          ru.catalog.titleA,
          <em key="b" className="md:ml-[1.2em]">
            {ru.catalog.titleB}
          </em>,
        ]}
      />
      <Suspense fallback={<div className="min-h-dvh border-t border-line" />}>
        <CatalogView />
      </Suspense>
    </div>
  );
}
