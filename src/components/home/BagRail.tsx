import Link from "next/link";
import type { CSSProperties } from "react";
import { BagPhoto } from "@/components/ui/BagPhoto";
import { PriceTag } from "@/components/ui/PriceTag";
import { ru } from "@/content/ru";
import { getBag } from "@/data/products";
import type { Bag } from "@/data/types";
import { formatPrice } from "@/lib/format";

/**
 * Витрина в сантиметрах: все сумки висят на одной штанге в одном масштабе,
 * поэтому дорожная и правда больше остальных.
 */
const STAGE = { width: 114, height: 96 };
const RAIL_Y = 4.5;
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

interface Hanger {
  slug: string;
  /** Размер файла main.png и верхняя точка ручки в нём, px. */
  img: { width: number; height: number; handleX: number };
  /** Толщина ручки, см: на столько она утоплена в крючок. */
  handle: number;
  /** Где висит на штанге и на какой высоте верх ручки, см. */
  x: number;
  top: number;
  /** Ритм качания, чтобы сумки не двигались хором. */
  swing: [duration: number, delay: number];
}

const hangers: Hanger[] = [
  {
    slug: "arna",
    img: { width: 1214, height: 922, handleX: 630 },
    handle: 1.2,
    x: 45.5,
    top: 47,
    swing: [4.6, -2.1],
  },
  {
    slug: "aila",
    img: { width: 678, height: 1129, handleX: 381 },
    handle: 1,
    x: 98,
    top: 37,
    swing: [4.2, -3.3],
  },
  {
    slug: "dana",
    img: { width: 1166, height: 1242, handleX: 592 },
    handle: 0.3,
    x: 19,
    top: 11.5,
    swing: [3.6, 0],
  },
  {
    slug: "alma",
    img: { width: 653, height: 720, handleX: 321 },
    handle: 1.1,
    x: 72,
    top: 12.5,
    swing: [3.9, -1.2],
  },
];

const R = 1.7;

function HangingBag({ bag, hanger }: { bag: Bag; hanger: Hanger }) {
  const { img, handle, x, top, swing } = hanger;
  const { left, right } = bag.cutoutBody ?? { left: 0, right: 1 };
  const cmPerPx = bag.dims.width / ((right - left) * img.width);
  const width = img.width * cmPerPx;
  const drop = top - RAIL_Y;
  const height = img.height * cmPerPx + drop;
  const hx = img.handleX * cmPerPx;
  // Центр дуги крючка: ручка лежит на её дне.
  const cy = handle + 0.3 - R;
  const viewBox = `0 ${-drop} ${width} ${height}`;
  const svg = "absolute inset-0 h-full w-full overflow-visible";

  return (
    <Link
      href={`/bag/${bag.slug}`}
      data-cursor={ru.cursor.view}
      aria-label={`${ru.types[bag.type]} «${bag.name}», ${formatPrice(bag.price)}`}
      className="swing tag-host group pointer-events-none absolute block"
      style={
        {
          left: pct(x - hx, STAGE.width),
          top: pct(RAIL_Y, STAGE.height),
          width: pct(width, STAGE.width),
          height: pct(height, STAGE.height),
          "--pivot": `${pct(hx, width)} 0`,
          animationDuration: `${swing[0]}s`,
          animationDelay: `${swing[1]}s`,
        } as CSSProperties
      }
    >
      <svg viewBox={viewBox} className={svg} aria-hidden>
        <g fill="none" strokeLinecap="round">
          <path
            d={`M${hx} ${-drop}V${cy - 3.2}C${hx} ${cy - 1.8} ${hx + R} ${cy - 1.6} ${hx + R} ${cy}A${R} ${R} 0 0 1 ${hx - R} ${cy}`}
            stroke="#A87F32"
            strokeWidth={0.72}
          />
          <path
            d={`M${hx - 0.14} ${-drop}V${cy - 3.2}`}
            stroke="#EBD292"
            strokeWidth={0.2}
          />
        </g>
        <rect
          x={hx - 0.9}
          y={-drop - 0.9}
          width={1.8}
          height={1.8}
          rx={0.4}
          fill="#C9A04A"
        />
        {bag.slug === "dana" && (
          // Металл на брелоке вырезался вместе с фоном: подкладываем его под фото.
          <path
            d="M300 1194H354L348 1232L312 1226Z"
            fill="#DAD6CF"
            transform={`scale(${cmPerPx})`}
          />
        )}
      </svg>
      <div
        className="pointer-events-auto absolute inset-x-0 bottom-0"
        style={{ height: pct(height - drop, height) }}
      >
        <BagPhoto
          src={bag.cutout}
          alt=""
          sizes="(min-width: 768px) 26vw, 50vw"
          priority
          className="object-contain"
        />
      </div>
      {/* Носик крючка — поверх ручки. */}
      <svg viewBox={viewBox} className={svg} aria-hidden>
        <g fill="none" strokeLinecap="round">
          <path
            d={`M${hx + 0.1} ${cy + R}A${R} ${R} 0 0 1 ${hx - R} ${cy}L${hx - R - 0.45} ${cy - 1}`}
            stroke="#C9A04A"
            strokeWidth={0.72}
          />
          <path
            d={`M${hx - 0.4} ${cy + R - 0.15}A${R} ${R} 0 0 1 ${hx - R - 0.05} ${cy}`}
            stroke="#F0DCA4"
            strokeWidth={0.18}
          />
        </g>
        <circle cx={hx - R - 0.5} cy={cy - 1.1} r={0.6} fill="#C9A04A" />
      </svg>
      <PriceTag
        price={bag.price}
        dims={bag.dims}
        className="absolute -right-4 bottom-[4%] hidden w-32 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 md:block"
      />
    </Link>
  );
}

export function BagRail() {
  return (
    <div
      className="relative z-[21] w-full"
      style={{ aspectRatio: `${STAGE.width} / ${STAGE.height}` }}
    >
      {/* Штанга неподвижна и уходит за правый край экрана. */}
      <div
        aria-hidden
        className="absolute left-[2.5%] h-[7px] w-[100vw] -translate-y-1/2 rounded-full bg-linear-to-b from-[#E9CF8B] via-[#C9A04A] to-[#7D5A1C] before:absolute before:-left-2 before:top-1/2 before:h-4 before:w-4 before:-translate-y-1/2 before:rounded-full before:bg-[#C9A04A]"
        style={{ top: pct(RAIL_Y, STAGE.height) }}
      />
      <div aria-hidden className="fir ny-only" />
      {hangers.map((hanger) => {
        const bag = getBag(hanger.slug);
        return bag && <HangingBag key={bag.slug} bag={bag} hanger={hanger} />;
      })}
    </div>
  );
}
