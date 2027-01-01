import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BagView } from "@/components/bag/BagView";
import { FitsInside } from "@/components/bag/FitsInside";
import { SizeDiagram } from "@/components/bag/SizeDiagram";
import { BagCard } from "@/components/catalog/BagCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { RevealLines } from "@/components/ui/Reveal";
import { ru } from "@/content/ru";
import { getBag, products } from "@/data/products";
import { similarBags } from "@/lib/catalog";
import { formatCm } from "@/lib/format";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;
export const generateStaticParams = () =>
  products.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const bag = getBag((await params).slug);
  if (!bag) return {};
  const size = `${formatCm(bag.dims.width)} × ${formatCm(bag.dims.height)} ${ru.common.cm}`;
  return {
    title: `${bag.name}, ${ru.types[bag.type].toLowerCase()} ${size}`,
    description: bag.description,
    alternates: { canonical: `/bag/${bag.slug}` },
  };
}

export default async function BagPage({ params }: Props) {
  const bag = getBag((await params).slug);
  if (!bag) notFound();
  const t = ru.bag;
  return (
    <>
      <div className="wrap pb-20 md:pt-8">
        <BagView bag={bag} />
      </div>

      <section
        aria-labelledby="size-title"
        className="bg-paper-2 py-20 md:py-28"
      >
        <div className="wrap">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <RevealLines
                id="size-title"
                className="display"
                lines={[t.sizeA, <em key="b">{t.sizeB}</em>]}
              />
              <p className="mt-5 max-w-md text-ink-soft">{t.sizeText}</p>
            </div>
            <MagneticButton
              href={`/fit?bag=${bag.slug}`}
              className="btn-primary"
            >
              {t.tryOn}
            </MagneticButton>
          </div>
          <SizeDiagram bag={bag} />
        </div>
      </section>

      <section aria-labelledby="fits-title" className="wrap py-20 md:py-28">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="fits-title" className="text-5xl md:text-6xl">
              {t.fits}
            </h2>
            <p className="mt-4 max-w-xs text-ink-soft">{t.fitsNote}</p>
          </div>
          <div className="lg:col-span-8">
            <FitsInside bag={bag} />
          </div>
        </div>
      </section>

      <section aria-labelledby="similar-title" className="wrap pb-28">
        <h2 id="similar-title" className="display mb-24">
          {t.similarA} <em>{t.similarB}</em>
        </h2>
        <div className="grid grid-cols-1 gap-x-8 gap-y-24 md:grid-cols-3">
          {similarBags(products, bag).map((b, i) => (
            <div
              key={b.slug}
              className={
                ["", "ml-9 md:ml-0 md:mt-20", "mr-9 md:mr-0 md:mt-8"][i]
              }
            >
              <BagCard
                bag={b}
                heading="h3"
                sizes="(min-width: 768px) 33vw, 100vw"
              />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
