import type { CSSProperties } from "react";
import { Logo } from "@/components/brand/Logo";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { ru } from "@/content/ru";
import { BagRail } from "./BagRail";

const t = ru.home;

export function Hero() {
  return (
    <section className="hero relative overflow-hidden">
      <div className="wrap grid items-center gap-x-8 pb-14 pt-10 md:min-h-[calc(100svh-var(--header-h)-96px)] md:grid-cols-12 md:pt-0">
        <div className="relative z-10 md:col-span-6 md:col-start-1 md:row-start-1">
          <h1 className="text-[clamp(2.8rem,8.4vw,7.7rem)] leading-[0.98]">
            {t.heroLines.map((line, i) => (
              <span
                key={line}
                className="line-mask hero-line"
                style={{ "--i": i } as CSSProperties}
              >
                <span>
                  {i === t.heroLines.length - 1 ? <em>{line}</em> : line}{" "}
                </span>
              </span>
            ))}
          </h1>
          <p className="mt-7 max-w-md text-lg text-ink-soft">{t.heroText}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <MagneticButton href="/catalog" className="btn-primary">
              {t.heroCta}
            </MagneticButton>
            <MagneticButton href="/fit" className="btn-ghost">
              {t.heroFit}
            </MagneticButton>
          </div>
        </div>
        <div className="-mx-5 mt-10 md:col-span-7 md:col-start-6 md:row-start-1 md:mx-0 md:mt-0 md:w-full md:max-w-[84svh] md:self-start md:justify-self-end">
          <BagRail />
        </div>
      </div>
      <div className="drift ny-only" aria-hidden />
      <Logo
        variant="seal"
        spin
        className="pointer-events-none absolute right-4 top-6 h-24 w-24 md:bottom-8 md:left-[40%] md:right-auto md:top-auto md:h-32 md:w-32"
      />
    </section>
  );
}
