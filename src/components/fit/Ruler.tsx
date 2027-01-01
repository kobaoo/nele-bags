import { HaloText } from "./HaloText";

interface RulerProps {
  x: number;
  floorY: number;
  k: number;
  /** До какой отметки рисовать, см. */
  maxCm: number;
}

/** Деления каждые 10 см, подписи каждые 50 см. */
export function Ruler({ x, floorY, k, maxCm }: RulerProps) {
  const marks = Array.from(
    { length: Math.floor(maxCm / 10) + 1 },
    (_, i) => i * 10,
  );
  return (
    <g aria-hidden pointerEvents="none">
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
