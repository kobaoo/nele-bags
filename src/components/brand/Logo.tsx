import {
  HANDLE_TRANSFORM,
  handlePathD,
  MONOGRAM_LETTER_TRANSFORM,
  MONOGRAM_STROKE,
  monogramBody,
  monogramHandle,
  monogramLetter,
  SEAL_TRANSFORM,
  sealText,
  sealWord,
  WORDMARK_VIEWBOX,
  wordmarkLetters,
} from "./logoPaths";

interface LogoProps {
  variant?: "wordmark" | "monogram" | "seal";
  /** Основной цвет знака. */
  color?: string;
  /** Цвет «вырезанных» деталей: буква в монограмме, текст на печати. */
  knockout?: string;
  /** Прорисовать ручку при загрузке. */
  draw?: boolean;
  /** Медленно вращать надпись печати. */
  spin?: boolean;
  className?: string;
  title?: string;
}

function Monogram({ color, knockout }: { color: string; knockout: string }) {
  return (
    <>
      <g className="logo-handle">
        <path
          d={monogramHandle}
          pathLength={1}
          fill="none"
          stroke={color}
          strokeWidth={MONOGRAM_STROKE}
          strokeLinecap="round"
        />
      </g>
      <path d={monogramBody} fill={color} />
      <path
        d={monogramLetter}
        fill={knockout}
        transform={MONOGRAM_LETTER_TRANSFORM}
      />
    </>
  );
}

export function Logo({
  variant = "wordmark",
  color = "var(--accent)",
  knockout = "var(--paper)",
  draw = false,
  spin = false,
  className,
  title,
}: LogoProps) {
  const a11y = title
    ? ({ role: "img", "aria-label": title } as const)
    : ({ "aria-hidden": true } as const);
  const cls = [draw && "logo-draw", className].filter(Boolean).join(" ");

  if (variant === "monogram") {
    return (
      <svg viewBox="0 0 200 200" className={cls} {...a11y}>
        <Monogram color={color} knockout={knockout} />
      </svg>
    );
  }
  if (variant === "seal") {
    return (
      <svg viewBox="0 0 200 200" className={cls} {...a11y}>
        <circle
          cx={100}
          cy={100}
          r={93.6}
          fill="none"
          stroke={color}
          strokeWidth={1.4}
        />
        <g className={spin ? "spin-slow" : undefined}>
          {/* Невидимый круг держит центр вращения ровно в середине. */}
          <circle cx={100} cy={100} r={98} fill="none" />
          <path
            d={sealText}
            fill={color}
            fillRule="evenodd"
            transform={SEAL_TRANSFORM}
          />
        </g>
        <circle cx={100} cy={100} r={57.3} fill={color} />
        <path
          d={sealWord}
          fill={knockout}
          fillRule="evenodd"
          transform={SEAL_TRANSFORM}
        />
      </svg>
    );
  }
  return (
    <svg viewBox={WORDMARK_VIEWBOX} className={cls} {...a11y}>
      <g fill={color}>
        {wordmarkLetters.map((d) => (
          <path key={d.slice(0, 24)} d={d} />
        ))}
      </g>
      <g className="logo-handle">
        <g transform={HANDLE_TRANSFORM}>
          <path
            d={handlePathD}
            pathLength={1}
            fill="none"
            stroke={color}
            strokeWidth={10.5}
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  );
}
