import {
  HEAD,
  PERSON_VIEW,
  personPoses,
  POSE_DEFAULT,
  type PoseId,
} from "@/lib/personShape";

interface PersonSilhouetteProps {
  /** Ось тела и пол в единицах родительского SVG. */
  x: number;
  floorY: number;
  /** Рост в единицах родительского SVG. */
  height: number;
  pose?: PoseId;
  face?: string | null;
  color?: string;
  detail?: string;
  opacity?: number;
}

export function PersonSilhouette({
  x,
  floorY,
  height,
  pose = POSE_DEFAULT,
  face,
  color = "var(--ink)",
  detail = "var(--paper)",
  opacity = 0.85,
}: PersonSilhouetteProps) {
  const { body, front, details } = personPoses[pose];
  const s = height / PERSON_VIEW.height;
  return (
    <g
      transform={`translate(${x - PERSON_VIEW.axis * s} ${floorY - height}) scale(${s})`}
    >
      <g fill={color} opacity={opacity}>
        {[...body, ...front].map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <g fill="none" stroke={detail} strokeOpacity={0.45} strokeWidth={2}>
        {[...details, ...front].map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {face && (
        <>
          <clipPath id="face-clip">
            <circle cx={HEAD.cx} cy={HEAD.cy} r={HEAD.r} />
          </clipPath>
          <image
            href={face}
            x={HEAD.cx - HEAD.r}
            y={HEAD.cy - HEAD.r}
            width={HEAD.r * 2}
            height={HEAD.r * 2}
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#face-clip)"
          />
          <circle
            cx={HEAD.cx}
            cy={HEAD.cy}
            r={HEAD.r}
            fill="none"
            stroke={color}
            strokeWidth={5}
          />
        </>
      )}
    </g>
  );
}
