import { HaloText } from "./HaloText";

/** Ширина белой полосы под линейкой, px. */
export const RULER_STRIP = 54;

interface RulerProps {
  x: number;
  floorY: number;
  k: number;
  /** До какой отметки рисовать, см. */
  maxCm: number;
}

/** Деления каждые 10 см, подписи каждые 50 см. Белая полоса держит контраст на любом фото. */
export function Ruler({ x, floorY, k, maxCm }: RulerProps) {
  const marks = Array.from(
    { length: Math.floor(maxCm / 10) + 1 },
    (_, i) => i * 10,
  );
  return (
    <g aria-hidden pointerEvents="none">
      <rect width={RULER_STRIP} height="100%" fill="#fff" />
      <path
        d={`M${x} ${floorY}V${floorY - maxCm * k}`}
        stroke="var(--accent)"
        strokeWidth={1.2}
      />
      {marks.map((cm) => {
        const major = cm % 50 === 0;
        const y = floorY - cm * k;
        return (
          <g key={cm}>
            <path
              d={`M${x} ${y}h${major ? 14 : 7}`}
              stroke="var(--accent)"
              strokeWidth={1.2}
            />
            {major && cm > 0 && (
              <HaloText
                transform={`translate(${x + 18} ${cm === maxCm ? y + 11 : y + 4})`}
                anchor="start"
                size={10}
                halo="#fff"
              >
                {cm}
              </HaloText>
            )}
          </g>
        );
      })}
    </g>
  );
}
