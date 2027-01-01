import { formatCm } from "@/lib/format";
import type { Box } from "@/lib/scale";
import { HaloText } from "./HaloText";

interface DimensionLinesProps {
  box: Box;
  widthCm: number;
  heightCm: number;
  /** С какой стороны корпуса идёт линия высоты. */
  side?: "left" | "right";
  color?: string;
  halo?: string;
}

/** Размерные линии как на чертеже: ширина сверху, высота сбоку. */
export function DimensionLines({
  box,
  widthCm,
  heightCm,
  side = "right",
  color = "var(--accent)",
  halo = "var(--paper)",
}: DimensionLinesProps) {
  const gap = 12;
  const y = box.y - gap;
  const x = side === "right" ? box.x + box.width + gap : box.x - gap;
  const right = box.x + box.width;
  const bottom = box.y + box.height;
  const tick = 4;
  return (
    <g pointerEvents="none">
      <g stroke={halo} strokeWidth={4} strokeOpacity={0.75} fill="none">
        <path d={`M${box.x} ${y}H${right}M${x} ${box.y}V${bottom}`} />
      </g>
      <g stroke={color} strokeWidth={1.2} fill="none">
        <path
          d={`M${box.x} ${y}H${right}M${box.x - tick} ${y + tick}l${2 * tick} ${-2 * tick}M${right - tick} ${y + tick}l${2 * tick} ${-2 * tick}M${box.x} ${y - 6}V${box.y - 2}M${right} ${y - 6}V${box.y - 2}`}
        />
        <path
          d={`M${x} ${box.y}V${bottom}M${x - tick} ${box.y + tick}l${2 * tick} ${-2 * tick}M${x - tick} ${bottom + tick}l${2 * tick} ${-2 * tick}`}
        />
      </g>
      <HaloText
        transform={`translate(${box.x + box.width / 2} ${y - 7})`}
        color={color}
        halo={halo}
      >
        {formatCm(widthCm)} см
      </HaloText>
      <HaloText
        transform={`translate(${x + (side === "right" ? 16 : -8)} ${box.y + box.height / 2}) rotate(-90)`}
        color={color}
        halo={halo}
      >
        {formatCm(heightCm)} см
      </HaloText>
    </g>
  );
}
