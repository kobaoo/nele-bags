import { ru } from "@/content/ru";
import type { BagDims } from "@/data/types";
import { formatCm, formatPrice } from "@/lib/format";

/** Картонная бирка на нитке. Качается при наведении на родителя .tag-host */
export function PriceTag({
  price,
  dims,
  className = "",
}: {
  price: number;
  dims: BagDims;
  className?: string;
}) {
  const size = `${formatCm(dims.width)} × ${formatCm(dims.height)} ${ru.common.cm}`;
  return (
    <svg
      viewBox="0 0 168 132"
      role="img"
      aria-label={`${formatPrice(price)}, ${size}`}
      className={`tag ${className}`}
    >
      <path
        d="M84 0C78 14 92 22 84 46"
        fill="none"
        stroke="var(--ink)"
        strokeWidth="1.2"
      />
      <path
        d="M30 34H138L164 58V126Q164 130 160 130H8Q4 130 4 126V58Z"
        fill="var(--paper)"
        stroke="var(--ink)"
        strokeOpacity=".28"
      />
      <circle
        cx="84"
        cy="48"
        r="6.5"
        fill="var(--paper-2)"
        stroke="var(--accent)"
        strokeWidth="2.5"
      />
      <text
        x="84"
        y="92"
        textAnchor="middle"
        fill="var(--ink)"
        className="font-serif font-semibold"
        fontSize="31"
      >
        {formatPrice(price)}
      </text>
      <text
        x="84"
        y="115"
        textAnchor="middle"
        fill="var(--accent)"
        className="font-caps font-medium"
        fontSize="10.5"
        letterSpacing="1"
      >
        {size}
      </text>
    </svg>
  );
}
