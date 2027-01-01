import type { ReactNode } from "react";

interface HaloTextProps {
  transform: string;
  children: ReactNode;
  color?: string;
  halo?: string;
  size?: number;
  anchor?: "start" | "middle";
}

/** Подпись с обводкой цвета фона. Два слоя вместо paint-order: его теряет экспорт в PNG. */
export function HaloText({
  transform,
  children,
  color = "var(--accent)",
  halo = "var(--paper)",
  size = 11,
  anchor = "middle",
}: HaloTextProps) {
  const style = {
    fontFamily: "var(--font-unbounded), sans-serif",
    fontWeight: 500,
    fontSize: size,
  };
  return (
    <g transform={transform} textAnchor={anchor}>
      <text
        style={style}
        fill={halo}
        stroke={halo}
        strokeWidth={4}
        strokeLinejoin="round"
        aria-hidden
      >
        {children}
      </text>
      <text style={style} fill={color}>
        {children}
      </text>
    </g>
  );
}
