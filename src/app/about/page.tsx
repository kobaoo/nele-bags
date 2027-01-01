import type { Metadata } from "next";
import Image from "next/image";
import { Logo } from "@/components/brand/Logo";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { RevealLines, Shutter } from "@/components/ui/Reveal";
import { BagPhoto } from "@/components/ui/BagPhoto";
import { ru } from "@/content/ru";

export const metadata: Metadata = {
  title: ru.meta.about,
  description: ru.meta.aboutDescription,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const t = ru.about;
  return (
    <div className="wrap pb-28 pt-12 md:pt-20">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-8">
          <RevealLines
            as="h1"
            className="text-[clamp(2.8rem,7.6vw,7rem)] leading-none"
            lines={[
              t.titleA,
              <em key="b" className="md:ml-[0.8em]">
                {t.titleB}
              </em>,
            ]}
          />
          <p className="mt-8 max-w-xl font-serif text-2xl leading-snug md:text-3xl">
            {t.lead}
          </p>
          <Image
            src="/brand/tag.webp"
            alt="Бирка nelé: estd 2026, Astana"
            width={869}
            height={458}
            className="mt-10 w-full max-w-[380px]"
          />
        </div>
        <Logo
          variant="seal"
          spin
          className="w-40 md:col-span-3 md:col-start-10 md:w-full md:max-w-60"
        />
      </div>
      <div className="mt-20 grid gap-12 md:grid-cols-12 md:gap-8">
        <Shutter className="aspect-[4/5] md:col-span-6">
          <BagPhoto
            src="/data/bags/aila/02.jpg"
            alt=""
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </Shutter>
        <div className="flex flex-col justify-end gap-10 md:col-span-5 md:col-start-8">
          {t.blocks.map((b) => (
            <section key={b.title}>
              <h2 className="text-4xl font-semibold">{b.title}</h2>
              <p className="mt-3 max-w-[56ch] text-ink-soft">{b.text}</p>
            </section>
          ))}
          <div>
            <MagneticButton href="/fit" className="btn-primary">
              {ru.home.teaserCta}
            </MagneticButton>
          </div>
        </div>
      </div>
    </div>
  );
}
