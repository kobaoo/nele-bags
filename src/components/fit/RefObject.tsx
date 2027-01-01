import type { RefObjectId } from "@/data/refObjects";

const INK = "var(--ink)";
const line = {
  fill: "none",
  stroke: INK,
  strokeWidth: 1.2,
  vectorEffect: "non-scaling-stroke",
} as const;
const shape = {
  stroke: INK,
  strokeWidth: 1.4,
  vectorEffect: "non-scaling-stroke",
} as const;

/** Каждая иконка заполняет поле 100 × 100 целиком и тянется до реальных Ш × В. */
const art: Record<RefObjectId, React.ReactNode> = {
  phone: (
    <>
      <rect width={100} height={100} rx={16} ry={8} fill="var(--ink)" />
      <rect
        x={6}
        y={3}
        width={88}
        height={94}
        rx={11}
        ry={5.5}
        fill="var(--sky)"
      />
      <rect
        x={34}
        y={6}
        width={32}
        height={3.4}
        rx={4}
        ry={1.7}
        fill="var(--ink)"
      />
    </>
  ),
  a4: (
    <>
      <path d="M0 0H100V100H0Z" fill="#fff" {...shape} />
      <path
        d="M14 14H60M14 24H86M14 32H86M14 40H78M14 52H86M14 60H70"
        {...line}
        strokeOpacity={0.45}
      />
    </>
  ),
  bottle: (
    <>
      <path
        d="M32 0H68V11H64C64 20 100 20 100 36V94Q100 100 82 100H18Q0 100 0 94V36C0 20 36 20 36 11H32Z"
        fill="var(--sky)"
        {...shape}
      />
      <path d="M0 46H100V74H0Z" fill="var(--accent)" />
      <path d="M32 11H68" {...line} />
    </>
  ),
  laptop: (
    <>
      <path
        d="M4 0H96Q100 0 100 5V95Q100 100 96 100H4Q0 100 0 95V5Q0 0 4 0Z"
        fill="#CDD0D6"
        {...shape}
      />
      <path
        d="M46 47C46 38 54 38 54 47M44 47H56L57 60H43Z"
        {...line}
        strokeOpacity={0.6}
      />
    </>
  ),
  wallet: (
    <>
      <path
        d="M4 0H96Q100 0 100 8V92Q100 100 96 100H4Q0 100 0 92V8Q0 0 4 0Z"
        fill="#B9773F"
        {...shape}
      />
      <path d="M0 50H100M76 50V70H86V50" {...line} />
      <path d="M4 42H96" {...line} stroke="#F5E3CB" strokeDasharray="3 2.5" />
    </>
  ),
  book: (
    <>
      <path d="M0 0H100V100H0Z" fill="var(--accent)" {...shape} />
      <path d="M9 0V100" {...line} stroke="var(--sky)" />
      <path d="M26 22H84V44H26Z" fill="var(--paper)" />
      <path d="M36 30H74M36 36H62" {...line} />
    </>
  ),
  umbrella: (
    <>
      <path d="M38 0H62V10H38Z" fill="var(--ink)" />
      <path
        d="M26 10H74L100 82Q100 86 90 86H10Q0 86 0 82Z"
        fill="#6F7145"
        {...shape}
      />
      <path
        d="M50 10V86M36 10L24 86M64 10L76 86"
        {...line}
        strokeOpacity={0.5}
      />
      <path d="M2 44H98V52H2Z" fill="#54562F" />
      <path d="M30 86H70V96Q70 100 60 100H40Q30 100 30 96Z" fill="var(--ink)" />
    </>
  ),
  cosmetics: (
    <>
      <path
        d="M8 12Q50 0 92 12Q100 30 100 84Q100 100 92 100H8Q0 100 0 84Q0 30 8 12Z"
        fill="#D9AFA4"
        {...shape}
      />
      <path d="M8 6H92V0H8Z" fill="#C9A04A" />
      <path d="M7 16Q50 4 93 16" {...line} />
      <path d="M86 4L92 24" {...line} strokeWidth={2} />
    </>
  ),
  keys: (
    <>
      <ellipse
        cx={50}
        cy={24}
        rx={46}
        ry={24}
        fill="none"
        {...shape}
        strokeWidth={2}
      />
      <path d="M38 44H62V92L50 100L38 92Z" fill="#C9A04A" {...shape} />
      <path d="M62 62H76V72H62M62 80H72" {...line} />
    </>
  ),
};

/** Предмет ровно width × height в единицах родительского SVG. */
export function RefObjectArt({
  id,
  width,
  height,
}: {
  id: RefObjectId;
  width: number;
  height: number;
}) {
  return <g transform={`scale(${width / 100} ${height / 100})`}>{art[id]}</g>;
}
