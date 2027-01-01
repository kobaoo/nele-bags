// Графика новогодней темы: node scripts/generate-newyear.ts → public/newyear/*.svg
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = "public/newyear";
mkdirSync(OUT, { recursive: true });

let seed = 27;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const between = (a: number, b: number) => a + (b - a) * rnd();
const n = (v: number) => Math.round(v);
const save = (name: string, w: number, h: number, body: string, extra = "") =>
  writeFileSync(
    `${OUT}/${name}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${extra}>${body}</svg>\n`,
  );

/* ---------- Еловая гирлянда на штанге: 15 единиц = 1 см витрины BagRail ---------- */
const FIR_W = 3000;
const FIR_H = 560;
const spineY = (x: number) => 165 + 16 * Math.sin(x / 190);

function needles(x: number, y: number, angle: number, length: number) {
  let d = "";
  const count = 11;
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const px = x + Math.cos(angle) * length * t;
    const py = y + Math.sin(angle) * length * t;
    for (const side of [-1, 1]) {
      const a = angle + side * between(0.45, 0.85) * (1 - t * 0.55);
      const l = between(40, 58) * (1 - t * 0.35);
      d += `M${n(px)} ${n(py)}l${n(Math.cos(a) * l)} ${n(Math.sin(a) * l)}`;
    }
  }
  return d;
}

const layers = [
  { color: "#0d2b20", width: 6, step: 36, length: 105 },
  { color: "#1b4a35", width: 5, step: 46, length: 90 },
  { color: "#3a7352", width: 3.6, step: 74, length: 72 },
];
const fir = layers
  .map(({ color, width, step, length }) => {
    let d = "";
    for (let x = 190; x < FIR_W; x += step) {
      for (const side of [-1, 1]) {
        // Ветки смотрят к левому концу, как в настоящей гирлянде.
        const angle = Math.PI - side * between(0.1, x < 260 ? 0.45 : 0.95);
        d += needles(
          x + between(0, 40),
          spineY(x),
          angle,
          length * between(0.75, 1.1),
        );
      }
    }
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  })
  .join("");

const ball = (x: number, drop: number, r: number, fill: string) => {
  const y = spineY(x);
  const cy = y + drop;
  return `<path d="M${x} ${n(y)}V${n(cy - r)}" stroke="#e9cf8b" stroke-width="3"/>
<rect x="${x - 11}" y="${n(cy - r - 15)}" width="22" height="20" rx="5" fill="#c9a04a"/>
<circle cx="${x}" cy="${n(cy)}" r="${r}" fill="url(#${fill})"/>
<path d="M${n(x - r * 0.62)} ${n(cy - r * 0.1)}A${n(r * 0.66)} ${n(r * 0.66)} 0 0 1 ${n(x - r * 0.1)} ${n(cy - r * 0.63)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="${n(r * 0.13)}" stroke-linecap="round"/>`;
};
const grad = (id: string, a: string, b: string, c: string) =>
  `<radialGradient id="${id}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;

let berries = "";
for (let x = 150; x < FIR_W; x += 118) {
  const y = spineY(x) + between(-34, 42);
  for (const [dx, dy] of [
    [0, 0],
    [22, 9],
    [8, 23],
  ] as const) {
    berries += `<circle cx="${n(x + dx)}" cy="${n(y + dy)}" r="12" fill="url(#red)"/><circle cx="${n(x + dx - 4)}" cy="${n(y + dy - 4)}" r="3" fill="#fff" fill-opacity=".75"/>`;
  }
}

save(
  "fir",
  FIR_W,
  FIR_H,
  `<defs>${grad("gold", "#fff0c2", "#dcb04f", "#7d5a1c")}${grad("red", "#ff8a7a", "#cf1f2b", "#6d0711")}${grad("milk", "#ffffff", "#f5e6d4", "#b99a86")}</defs>
${ball(180, 200, 48, "gold")}${ball(488, 165, 34, "milk")}${ball(578, 225, 48, "gold")}${ball(873, 180, 40, "milk")}${ball(968, 250, 46, "gold")}${ball(1298, 180, 38, "red")}${ball(1388, 260, 50, "gold")}${ball(1643, 190, 42, "milk")}${ball(1740, 280, 50, "gold")}${ball(2010, 200, 44, "red")}${ball(2200, 270, 52, "gold")}${ball(2520, 200, 42, "milk")}
${fir}${berries}`,
);

/* ---------- Гирлянда огоньков: провод с лампами и два слоя свечения ---------- */
const TILE = 480;
const SAG = 30;
const wireY = (x: number) => 2 + SAG * (1 - ((x - TILE / 2) / (TILE / 2)) ** 2);
const bulbs = [0, 1, 2, 3, 4, 5].map((i) => {
  const x = 40 + i * 80;
  return { x, y: wireY(x), color: ["#f7c766", "#e2343b", "#2f8f5b"][i % 3] };
});
const bulb = (b: (typeof bulbs)[number]) =>
  `<g transform="translate(${b.x} ${n(b.y)})"><rect x="-4" y="-1" width="8" height="8" rx="2" fill="#3b1114"/><path d="M-4 7C-9 13-7 23 0 27C7 23 9 13 4 7Z" fill="${b.color}"/><path d="M-3 12C-4 15-4 18-2 20" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round"/></g>`;
save(
  "lights",
  TILE,
  76,
  `<path d="M0 2Q${TILE / 2} ${2 + SAG * 2} ${TILE} 2" fill="none" stroke="#3b1114" stroke-width="2"/>${bulbs.map(bulb).join("")}`,
);
for (const [name, rest] of [
  ["lights-a", 0],
  ["lights-b", 1],
] as const) {
  const own = bulbs.filter((_, i) => i % 2 === rest);
  save(
    name,
    TILE,
    76,
    `<defs>${own.map((b) => `<radialGradient id="g${b.x}"><stop offset="0" stop-color="#fff6dc" stop-opacity=".95"/><stop offset=".3" stop-color="${b.color}" stop-opacity=".6"/><stop offset="1" stop-color="${b.color}" stop-opacity="0"/></radialGradient>`).join("")}</defs>${own.map((b) => `<circle cx="${b.x}" cy="${n(b.y + 16)}" r="28" fill="url(#g${b.x})"/>`).join("")}`,
  );
}

/* ---------- Скандинавский узор крестиком ---------- */
/** Снежинка и ромб по очереди, оба симметричны относительно своего центра. */
const isStitch = (x: number, y: number) => {
  const dy = Math.abs(y - 7);
  if (dy === 7) return x % 2 === 0;
  const a = Math.abs(x - 6);
  const flake =
    (a === 0 && dy <= 5) ||
    (dy === 0 && a <= 5) ||
    (a === dy && a <= 4) ||
    (a === 1 && dy === 4) ||
    (a === 4 && dy === 1);
  const b = Math.min(Math.abs(x - 18), 24 - Math.abs(x - 18));
  const rhomb = b + dy === 4 || b + dy <= 1 || (b === 6 && dy === 4);
  return flake || rhomb;
};
const chart = Array.from({ length: 15 }, (_, y) =>
  Array.from({ length: 24 }, (_, x) => (isStitch(x, y) ? "x" : ".")).join(""),
);
const CELL = 6;
const stitches = chart
  .flatMap((row, y) =>
    [...row].map((c, x) =>
      c === "x" ? `M${x * CELL + 1} ${y * CELL + 1}l4 4m0-4l-4 4` : "",
    ),
  )
  .join("");
save(
  "nordic",
  24 * CELL,
  chart.length * CELL,
  `<path d="${stitches}" fill="none" stroke="#fbeedd" stroke-width="1.7" stroke-linecap="round"/>`,
);

/* ---------- Сугроб: белый низ и шапка снега сверху ---------- */
save(
  "drift",
  1600,
  90,
  `<path d="M0 62C170 8 330 20 520 50S840 84 1010 42S1390 2 1600 48V90H0Z" fill="#f3e4d6" fill-opacity=".55"/><path d="M0 76C210 40 400 50 610 72S960 78 1160 56S1450 40 1600 66V90H0Z" fill="#fffaf4"/>`,
  ' preserveAspectRatio="none"',
);
save(
  "snowcap",
  1200,
  70,
  `<path d="M0 0H1200V26C1160 26 1150 52 1112 50S1060 24 1010 28S950 66 900 62S840 26 780 26S720 48 676 46S620 22 570 26S500 68 446 62S390 28 330 28S270 50 226 46S170 24 120 28S40 26 0 26Z" fill="#fffaf4"/>`,
);
