import { useId } from "react";
import { bodyPath, flapPath, handlePath } from "@/lib/bagShapes";
import { type Box, imageBoxForBody } from "@/lib/scale";
import type { StageBag } from "@/lib/stage";

interface BagArtProps {
  bag: StageBag;
  /** Прямоугольник корпуса: сумка заполнит его точно. */
  box: Box;
  color?: string;
}

/** Фото сумки по cutoutBody или генеративный силуэт со штриховкой. */
export function BagArt({ bag, box, color = "var(--accent)" }: BagArtProps) {
  const hatch = `hatch-${useId().replace(/:/g, "")}`;
  if (bag.image && bag.body) {
    const img = imageBoxForBody(box, bag.body);
    return <image href={bag.image} {...img} preserveAspectRatio="none" />;
  }
  const { width: w, height: h } = box;
  const body = bodyPath(bag.type, w, h);
  const drop = ((bag.dims.handleDrop ?? 0) / bag.dims.height) * h;
  const handle = handlePath(bag.type, w, h, drop);
  const thick = Math.max(2, Math.min(w, h) * 0.045);
  return (
    <g transform={`translate(${box.x} ${box.y})`}>
      <defs>
        <pattern
          id={hatch}
          width={6}
          height={6}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <path
            d="M0 0V6"
            stroke={color}
            strokeWidth={1.3}
            strokeOpacity={0.55}
          />
        </pattern>
      </defs>
      {handle && (
        <path
          d={handle}
          fill="none"
          stroke={color}
          strokeWidth={thick}
          strokeLinecap="round"
        />
      )}
      <path d={body} fill="var(--paper)" />
      <path
        d={body}
        fill={`url(#${hatch})`}
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <path
        d={flapPath(bag.type, w, h)}
        fill="none"
        stroke={color}
        strokeWidth={1.3}
      />
    </g>
  );
}
