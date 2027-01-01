"use client";

import { useState } from "react";
import { BagArt } from "@/components/fit/BagArt";
import { DimensionLines } from "@/components/fit/DimensionLines";
import { PersonSilhouette } from "@/components/fit/PersonSilhouette";
import { useSprung } from "@/components/fit/useSprung";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { RangeSlider } from "@/components/ui/RangeSlider";
import { RevealLines } from "@/components/ui/Reveal";
import { ru } from "@/content/ru";
import { pxPerCmFromStage } from "@/lib/scale";
import { bagPosition, bodyBox, customBag } from "@/lib/stage";

const t = ru.home;
const H = 720;
const W = 620;
const FLOOR = 700;
const PERSON = 165;

/** Мини-сцена: та же математика масштаба, что и в /fit. */
export function FitTeaser() {
  const [width, setWidth] = useState(28);
  const w = useSprung(width);
  const k = pxPerCmFromStage(FLOOR, 176);
  const bag = customBag("tote", { width: w, height: w * 0.78, depth: 10 }, "");
  const pos = bagPosition(bag, "hand", PERSON);
  const box = bodyBox(bag.dims, pos, k, 250, FLOOR);

  return (
    <section
      aria-labelledby="teaser-title"
      className="on-accent overflow-hidden bg-accent text-paper"
    >
      <div className="nordic ny-only" aria-hidden />
      <div className="wrap grid items-center gap-x-8 pt-20 md:grid-cols-12 md:pt-0">
        <div className="md:col-span-6 md:py-28 lg:col-span-5">
          <RevealLines
            id="teaser-title"
            className="display"
            lines={[t.teaserA, <em key="b">{t.teaserB}</em>]}
          />
          <p className="mt-6 max-w-md text-lg">{t.teaserText}</p>
          <RangeSlider
            className="mt-8 max-w-md [&_.range]:text-paper [&_.range]:[--thumb:var(--accent)]"
            label={t.teaserWidth}
            min={14}
            max={46}
            value={width}
            display={`${width} ${ru.common.cm}`}
            onChange={setWidth}
          />
          <div className="mt-6">
            <MagneticButton
              href={`/fit?type=tote&size=${width}x${Math.round(width * 0.78)}x10`}
              className="btn-paper"
            >
              {t.teaserCta}
            </MagneticButton>
          </div>
        </div>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full md:col-span-6 md:self-end lg:col-start-7"
          aria-hidden
        >
          <defs>
            <pattern
              id="teaser-grid"
              x={0}
              y={FLOOR}
              width={10 * k}
              height={10 * k}
              patternUnits="userSpaceOnUse"
            >
              <path
                d={`M0 0H${10 * k}M0 0V${10 * k}`}
                stroke="var(--sky)"
                strokeOpacity=".22"
                fill="none"
              />
            </pattern>
          </defs>
          <rect width={W} height={FLOOR} fill="url(#teaser-grid)" />
          <path d={`M0 ${FLOOR}H${W}`} stroke="var(--paper)" />
          <PersonSilhouette
            x={250}
            floorY={FLOOR}
            height={PERSON * k}
            color="var(--ink)"
            detail="var(--sky)"
            opacity={1}
          />
          <BagArt bag={bag} box={box} color="var(--accent)" />
          <DimensionLines
            box={box}
            widthCm={width}
            heightCm={Math.round(width * 0.78)}
            color="var(--paper)"
            halo="var(--accent)"
          />
        </svg>
      </div>
    </section>
  );
}
