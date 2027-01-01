import { RefObjectArt } from "@/components/fit/RefObject";
import { ru } from "@/content/ru";
import { getRefObject } from "@/data/refObjects";
import type { Bag } from "@/data/types";
import { bodyPath, flapPath, handlePath } from "@/lib/bagShapes";
import { formatCm } from "@/lib/format";

const t = ru.bag;

/** Чертёж: анфас, вид сбоку, телефон и A4. Всё в одном масштабе, 1 единица = 1 мм. */
export function SizeDiagram({ bag }: { bag: Bag }) {
  const mm = 10;
  const w = bag.dims.width * mm;
  const h = bag.dims.height * mm;
  const d = bag.dims.depth * mm;
  const drop = (bag.dims.handleDrop ?? 0) * mm;
  const phone = getRefObject("phone");
  const a4 = getRefObject("a4");

  const fs = 15;
  const left = 30;
  const top = Math.max(drop, a4.height * mm - h, 0) + 70;
  const floor = top + h;
  const handleX = left + w + 24;
  const sideX = left + w + 118;
  const phoneX = sideX + d + 92;
  const a4X = phoneX + phone.width * mm + 40;
  const W = a4X + a4.width * mm + 24;
  const H = floor + 74;

  const label = {
    fontSize: fs,
    fill: "var(--accent)",
    className: "font-caps font-medium",
  } as const;
  const cm = (v: number) => `${formatCm(v)} ${ru.common.cm}`;
  const hLine = (x1: number, x2: number, y: number) =>
    `M${x1} ${y}H${x2}M${x1 - 5} ${y + 5}l10 -10M${x2 - 5} ${y + 5}l10 -10M${x1} ${y - 14}V${floor + 6}M${x2} ${y - 14}V${floor + 6}`;
  const vLine = (x: number, y1: number, y2: number) =>
    `M${x} ${y1}V${y2}M${x - 5} ${y1 + 5}l10 -10M${x - 5} ${y2 + 5}l10 -10`;

  const parts = [
    `${t.width} ${cm(bag.dims.width)}`,
    `${t.height} ${cm(bag.dims.height)}`,
    `${t.depth} ${cm(bag.dims.depth)}`,
  ];
  return (
    <div
      className="no-scrollbar overflow-x-auto"
      tabIndex={0}
      role="group"
      aria-label={`${t.sizeA}: ${parts.join(", ")}`}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block w-full min-w-[640px]"
        aria-hidden
      >
        <path d={`M0 ${floor}H${W}`} stroke="var(--ink)" strokeOpacity=".4" />
        <g
          transform={`translate(${left} ${top})`}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2.4}
          strokeLinejoin="round"
        >
          {drop > 0 && (
            <path
              d={handlePath(bag.type, w, h, drop)}
              strokeWidth={9}
              strokeLinecap="round"
            />
          )}
          <path d={bodyPath(bag.type, w, h)} fill="var(--paper)" />
          <path d={flapPath(bag.type, w, h)} strokeWidth={1.6} />
          <path
            d={bodyPath(bag.type, w, h)}
            strokeWidth={1}
            strokeDasharray="6 5"
            transform={`translate(${w * 0.025} ${h * 0.03}) scale(.95 .94)`}
          />
        </g>
        <g fill="none" stroke="var(--accent)" strokeWidth={2.4}>
          <path
            d={`M${sideX + d * 0.3} ${top}H${sideX + d * 0.7}L${sideX + d} ${floor}H${sideX}Z`}
            fill="var(--paper)"
            strokeLinejoin="round"
          />
          <path
            d={`M${sideX + d / 2} ${top}V${floor}`}
            strokeWidth={1}
            strokeDasharray="6 5"
          />
        </g>
        <g fill="none" stroke="var(--accent)" strokeWidth={1.4}>
          <path d={hLine(left, left + w, floor + 30)} />
          <path d={hLine(sideX, sideX + d, floor + 30)} />
          <path d={vLine(handleX, top, floor)} />
          {drop > 0 && (
            <path d={vLine(handleX, top - drop, top)} strokeDasharray="4 3" />
          )}
        </g>
        <text {...label} x={left + w / 2} y={floor + 58} textAnchor="middle">
          {cm(bag.dims.width)}
        </text>
        <text {...label} x={sideX + d / 2} y={floor + 58} textAnchor="middle">
          {cm(bag.dims.depth)}
        </text>
        <text {...label} x={handleX + 10} y={top + h / 2 + 5}>
          {cm(bag.dims.height)}
        </text>
        {drop > 0 && (
          <text {...label} x={handleX + 10} y={top - drop / 2 + 5}>
            {cm(bag.dims.handleDrop ?? 0)}
          </text>
        )}
        <g transform={`translate(${phoneX} ${floor - phone.height * mm})`}>
          <RefObjectArt
            id="phone"
            width={phone.width * mm}
            height={phone.height * mm}
          />
        </g>
        <g transform={`translate(${a4X} ${floor - a4.height * mm})`}>
          <RefObjectArt id="a4" width={a4.width * mm} height={a4.height * mm} />
        </g>
        <g fontSize={17} fill="var(--ink-soft)" textAnchor="middle">
          <text x={phoneX + (phone.width * mm) / 2} y={floor + 28}>
            {phone.name}
          </text>
          <text x={a4X + (a4.width * mm) / 2} y={floor + 28}>
            {a4.name}
          </text>
        </g>
      </svg>
      {bag.dims.strapDrop && bag.dims.strapDrop !== bag.dims.handleDrop && (
        <p className="mt-4">
          {t.strap}:{" "}
          <span className="font-bold text-accent">
            {cm(bag.dims.strapDrop)}
          </span>
        </p>
      )}
    </div>
  );
}
