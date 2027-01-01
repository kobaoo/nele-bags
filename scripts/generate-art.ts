/**
 * Рисует демо-иллюстрации сумок и файлы логотипа. Запуск: npm run art
 * 1 см = 20 единиц viewBox, поэтому корпус сумки точен до миллиметра.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { bodyPath, flapPath, handlePath } from "../src/lib/bagShapes.ts";
import { products } from "../src/data/products.ts";
import type { Bag } from "../src/data/types.ts";
import * as logo from "../src/components/brand/logoPaths.ts";

const U = 20;
const C = {
  paper: "#F5F3EF",
  paper2: "#ECE8E1",
  ink: "#10131A",
  accent: "#0047AB",
  sky: "#C9D6F2",
};
const LEATHER: Record<string, string> = {
  cobalt: "#0B4CB0",
  sky: "#B4C6EC",
  milk: "#EAE3D6",
  ink: "#1D212C",
  caramel: "#B9773F",
  powder: "#D9AFA4",
  olive: "#6F7145",
  cognac: "#8A4B2A",
};

interface Scene {
  main: string;
  variants: string[];
  wall: string;
  floor: string;
  detailWall: string;
  /** точка фокуса детали, доли корпуса */
  focus: [number, number];
}
const SCENES: Record<string, Scene> = {
  dana: {
    main: "cobalt",
    variants: ["ink", "caramel"],
    wall: "#DDE5F6",
    floor: "#C9D6F2",
    detailWall: "#ECE8E1",
    focus: [0.34, 0.14],
  },
  mira: {
    main: "caramel",
    variants: ["olive", "ink"],
    wall: "#EFE6DA",
    floor: "#E2D3C0",
    detailWall: "#0047AB",
    focus: [0.5, 0.52],
  },
  nur: {
    main: "powder",
    variants: ["sky", "cobalt"],
    wall: "#0047AB",
    floor: "#003D94",
    detailWall: "#F0E2DC",
    focus: [0.5, 0.6],
  },
  saya: {
    main: "milk",
    variants: ["olive"],
    wall: "#C9D6F2",
    floor: "#B5C6EA",
    detailWall: "#0047AB",
    focus: [0.5, 0.45],
  },
  aila: {
    main: "ink",
    variants: ["cobalt", "powder"],
    wall: "#E8E3DA",
    floor: "#DAD3C7",
    detailWall: "#C9D6F2",
    focus: [0.5, 0.6],
  },
  alma: {
    main: "olive",
    variants: ["cognac"],
    wall: "#E9E6D9",
    floor: "#DAD6C3",
    detailWall: "#E9E6D9",
    focus: [0.33, 0.55],
  },
  leya: {
    main: "sky",
    variants: ["cobalt", "milk"],
    wall: "#F0ECE5",
    floor: "#E2DCD1",
    detailWall: "#0047AB",
    focus: [0.5, 0.3],
  },
  arna: {
    main: "cognac",
    variants: ["ink"],
    wall: "#E6DCD2",
    floor: "#D8C9BA",
    detailWall: "#C9D6F2",
    focus: [0.3, 0.3],
  },
};

const f = (v: number): string => (Math.round(v * 100) / 100).toString();

function mix(hex: string, to: string, t: number): string {
  const p = (s: string) =>
    [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const a = p(hex);
  const b = p(to);
  return `#${a
    .map((v, i) =>
      Math.round(v + ((b[i] ?? 0) - v) * t)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}
const light = (h: string, t: number) => mix(h, "#FFF8EC", t);
const dark = (h: string, t: number) => mix(h, "#0A0C14", t);
const isDark = (h: string) =>
  parseInt(h.slice(1, 3), 16) * 0.3 +
    parseInt(h.slice(3, 5), 16) * 0.59 +
    parseInt(h.slice(5, 7), 16) * 0.11 <
  70;

const ring = (x: number, y: number, r: number, t = 5) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="none" stroke="#5E4415" stroke-width="${t + 3}"/><circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="none" stroke="url(#brass)" stroke-width="${t}"/>`;
const stud = (x: number, y: number, r = 5) =>
  `<circle cx="${f(x + 1)}" cy="${f(y + 2)}" r="${r}" fill="#000" opacity=".3"/><circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="url(#brassR)"/>`;
const stitch = (d: string, color: string, extra = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.2" stroke-dasharray="8 5" stroke-linecap="round" ${extra}/>`;

interface Art {
  defs: string;
  art: string;
}

/** Сумка в координатах корпуса: 0..w × 0..h, ручки уходят вверх (y < 0). */
function drawBag(bag: Bag, colorId: string, p: string): Art {
  const base = LEATHER[colorId] ?? "#888888";
  const w = bag.dims.width * U;
  const h = bag.dims.height * U;
  const drop = (bag.dims.handleDrop ?? 0) * U;
  const body = bodyPath(bag.type, w, h);
  const handle = handlePath(bag.type, w, h, drop);
  const flap = flapPath(bag.type, w, h);
  const thread = isDark(base)
    ? light(base, 0.45)
    : colorId === "milk"
      ? C.accent
      : light(base, 0.6);
  const edge = dark(base, 0.5);
  const canvasBag = bag.type === "shopper";
  const trim = canvasBag
    ? colorId === "milk"
      ? LEATHER.cobalt!
      : LEATHER.cognac!
    : base;
  const hw =
    bag.type === "backpack"
      ? 20
      : bag.slug === "leya"
        ? 26
        : bag.type === "baguette"
          ? 30
          : 28;

  const defs = `
<linearGradient id="${p}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(base, 0.14)}"/><stop offset=".45" stop-color="${base}"/><stop offset="1" stop-color="${dark(base, 0.3)}"/></linearGradient>
<linearGradient id="${p}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(base, 0.24)}"/><stop offset=".7" stop-color="${light(base, 0.05)}"/><stop offset="1" stop-color="${dark(base, 0.1)}"/></linearGradient>
<linearGradient id="${p}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#05070D" stop-opacity=".42"/><stop offset=".12" stop-color="#05070D" stop-opacity=".08"/><stop offset=".3" stop-color="#fff" stop-opacity=".12"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="#05070D" stop-opacity=".1"/><stop offset="1" stop-color="#05070D" stop-opacity=".48"/></linearGradient>
<clipPath id="${p}c"><path d="${body}"/></clipPath>`;

  const handleArt = (dy: number, tone: number) => {
    if (!handle) return "";
    const c = tone ? dark(trim, tone) : trim;
    return `<g transform="translate(0 ${dy})" fill="none" stroke-linecap="round"><path d="${handle}" stroke="${dark(c, 0.55)}" stroke-width="${hw}"/><path d="${handle}" stroke="${c}" stroke-width="${hw - 4}"/><path d="${handle}" stroke="${light(c, 0.3)}" stroke-width="${f(hw * 0.3)}" opacity=".55" transform="translate(${-hw * 0.14} ${-hw * 0.14})"/>${tone ? "" : stitch(handle, trim === base ? thread : light(trim, 0.5), 'opacity=".75"')}</g>`;
  };

  const shade = `<g clip-path="url(#${p}c)"><rect width="${w}" height="${h}" fill="url(#${p}s)"/><ellipse cx="${f(w * 0.32)}" cy="${f(h * 0.2)}" rx="${f(w * 0.24)}" ry="${f(h * 0.13)}" fill="#fff" opacity="${isDark(base) ? 0.12 : 0.17}" filter="url(#soft)"/><ellipse cx="${f(w / 2)}" cy="${f(h * 1.02)}" rx="${f(w * 0.6)}" ry="${f(h * 0.13)}" fill="#05070D" opacity=".35" filter="url(#soft)"/></g>`;
  const insetBody = (d: number) =>
    `transform="translate(${d} ${d}) scale(${f(1 - (2 * d) / w)} ${f(1 - (2 * d) / h)})"`;
  const shell = `<path d="${body}" fill="url(#${p}b)"/>`;
  // Обводка внутри контура (клип), чтобы корпус не вылезал за свои размеры.
  const rim = `<g clip-path="url(#${p}c)"><path d="${body}" fill="none" stroke="${edge}" stroke-width="7"/></g>`;
  const closedFlap = (d: string) => `${d}V0H0Z`;
  const flapArt = () =>
    `<g clip-path="url(#${p}c)"><path d="${closedFlap(flap)}" fill="#05070D" opacity=".5" transform="translate(0 12)" filter="url(#soft2)"/><path d="${closedFlap(flap)}" fill="url(#${p}f)"/><path d="${flap}" fill="none" stroke="${edge}" stroke-width="5"/><path d="${flap}" fill="none" stroke="${light(base, 0.5)}" stroke-width="1.6" transform="translate(0 -4)" opacity=".7"/>${stitch(flap, thread, `transform="translate(${f(w * 0.02)} ${f(-h * 0.035)}) scale(.96 1)"`)}</g>`;
  const emboss = (
    x: number,
    y: number,
    s: number,
    color = dark(base, 0.42),
    op = 1,
  ) => {
    const g = (dx: number, dy: number, col: string, o: number) =>
      `<g transform="translate(${f(x - 168 * s + dx)} ${f(y - 120 * s + dy)}) scale(${s})" opacity="${o}" fill="${col}">${logo.wordmarkLetters.map((d) => `<path d="${d}"/>`).join("")}<path d="${logo.handlePathD}" transform="${logo.HANDLE_TRANSFORM}" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round"/></g>`;
    return g(0, 1.4, light(base, 0.5), 0.55) + g(0, 0, color, op);
  };
  const tab = (x: number, y: number, tw: number, th: number, col = base) =>
    `<path d="M${f(x - tw / 2)} ${f(y)}h${f(tw)}v${f(th - tw / 2)}a${f(tw / 2)} ${f(tw / 2)} 0 0 1 ${f(-tw)} 0z" fill="#05070D" opacity=".35" transform="translate(3 5)"/><path d="M${f(x - tw / 2)} ${f(y)}h${f(tw)}v${f(th - tw / 2)}a${f(tw / 2)} ${f(tw / 2)} 0 0 1 ${f(-tw)} 0z" fill="${col}" stroke="${dark(col, 0.45)}" stroke-width="2.5"/>${stitch(`M${f(x - tw / 2 + 6)} ${f(y + 5)}v${f(th - tw / 2 - 5)}a${f(tw / 2 - 6)} ${f(tw / 2 - 6)} 0 0 0 ${f(tw - 12)} 0v${f(-(th - tw / 2 - 5))}`, light(col, 0.5), 'opacity=".8"')}`;
  const buckle = (x: number, y: number, bw: number, bh: number) =>
    `<rect x="${f(x - bw / 2)}" y="${f(y - bh / 2)}" width="${bw}" height="${bh}" rx="6" fill="none" stroke="#5E4415" stroke-width="10"/><rect x="${f(x - bw / 2)}" y="${f(y - bh / 2)}" width="${bw}" height="${bh}" rx="6" fill="none" stroke="url(#brass)" stroke-width="7"/><path d="M${f(x)} ${f(y - bh / 2)}V${f(y + bh / 2 + 4)}" stroke="url(#brass)" stroke-width="5" stroke-linecap="round"/>`;

  let art = "";
  switch (bag.slug) {
    case "aila": {
      art = `${shell}${shade}${flapArt()}
<g clip-path="url(#${p}c)"><path d="M0 0H${w}V${f(h * 0.05)}H0Z" fill="${light(base, 0.3)}" opacity=".5"/></g>
<circle cx="${w / 2 + 2}" cy="${f(h * 0.56 + 5)}" r="17" fill="#000" opacity=".4" filter="url(#soft2)"/><circle cx="${w / 2}" cy="${f(h * 0.56)}" r="16" fill="url(#brassR)" stroke="#5E4415" stroke-width="1.5"/><path d="M${w / 2 - 6} ${f(h * 0.56 + 3)}c0-13 12-13 12 0" fill="none" stroke="#6B4C14" stroke-width="2.6" stroke-linecap="round"/>
${emboss(w * 0.85, h * 0.86, 0.13)}${rim}`;
      break;
    }
    case "mira": {
      art = `${handleArt(-4, 0.3)}${shell}${stitch(body, thread, insetBody(9))}${shade}${flapArt()}
<g><path d="M${w / 2 - 20} ${f(h * 0.1)}h40v${f(h * 0.62)}l-20 14l-20-14z" fill="#05070D" opacity=".4" transform="translate(3 6)" filter="url(#soft2)"/><path d="M${w / 2 - 20} ${f(h * 0.1)}h40v${f(h * 0.62)}l-20 14l-20-14z" fill="${light(base, 0.08)}" stroke="${edge}" stroke-width="2.5"/>${stitch(`M${w / 2 - 14} ${f(h * 0.13)}v${f(h * 0.57)}M${w / 2 + 14} ${f(h * 0.13)}v${f(h * 0.57)}`, thread)}${buckle(w / 2, h * 0.52, 58, 40)}</g>
${emboss(w * 0.8, h * 0.42, 0.15)}
${handleArt(0, 0)}${stud(w * 0.05 + 1, h * 0.1, 7)}${stud(w * 0.95 - 1, h * 0.1, 7)}${rim}`;
      break;
    }
    case "nur": {
      const lx = w / 2;
      const ly = h * 0.59;
      art = `${shell}${stitch(body, thread, insetBody(10))}${shade}${flapArt()}
<ellipse cx="${lx + 2}" cy="${f(ly + 6)}" rx="33" ry="20" fill="#000" opacity=".4" filter="url(#soft2)"/><ellipse cx="${lx}" cy="${f(ly)}" rx="32" ry="19" fill="url(#brassR)" stroke="#5E4415" stroke-width="1.5"/><ellipse cx="${lx}" cy="${f(ly)}" rx="25" ry="13" fill="none" stroke="#7A5A1C" stroke-width="1.4" opacity=".7"/><rect x="${lx - 5}" y="${f(ly - 13)}" width="10" height="26" rx="5" fill="url(#brass)" stroke="#5E4415" stroke-width="1.5"/>
${ring(w * 0.075, h * 0.1, 11)}${ring(w * 0.925, h * 0.1, 11)}
${emboss(w / 2, h * 0.27, 0.19)}${rim}`;
      break;
    }
    case "dana": {
      const x1 = w * 0.27;
      const x2 = w * 0.73;
      art = `${handleArt(14, 0.38)}${shell}${stitch(body, thread, insetBody(10))}
<g clip-path="url(#${p}c)"><path d="M${f(w * 0.2)} 0L${f(w * 0.215)} ${h}M${f(w * 0.8)} 0L${f(w * 0.785)} ${h}" stroke="${edge}" stroke-width="3"/>${stitch(`M${f(w * 0.2 + 9)} 0L${f(w * 0.215 + 9)} ${h}M${f(w * 0.8 - 9)} 0L${f(w * 0.785 - 9)} ${h}`, thread)}<rect width="${w}" height="${f(h * 0.045)}" fill="${light(base, 0.2)}" opacity=".7"/></g>
${shade}${tab(x1, h * 0.05, 46, 92)}${tab(x2, h * 0.05, 46, 92)}${handleArt(0, 0)}${stud(x1, h * 0.16 + 22)}${stud(x2, h * 0.16 + 22)}
${emboss(w / 2, h * 0.34, 0.3)}${rim}`;
      break;
    }
    case "leya": {
      const x1 = w * 0.27;
      const x2 = w * 0.73;
      art = `${handleArt(8, 0.32)}${shell}${stitch(body, thread, insetBody(9))}
<g clip-path="url(#${p}c)"><path d="M0 0H${w}L${f(w * 0.94)} ${f(h * 0.3)}H${f(w * 0.06)}Z" fill="#05070D" opacity=".45" transform="translate(0 9)" filter="url(#soft2)"/><path d="M0 0H${w}L${f(w * 0.985)} ${f(h * 0.3)}H${f(w * 0.015)}Z" fill="url(#${p}f)" stroke="${edge}" stroke-width="3"/>${stitch(`M${f(w * 0.03)} ${f(h * 0.26)}H${f(w * 0.97)}`, thread)}</g>${shade}
<path d="M${w / 2 - 26} ${f(h * 0.1)}h52v${f(h * 0.3)}a26 26 0 0 1 -52 0z" fill="#05070D" opacity=".4" transform="translate(3 6)" filter="url(#soft2)"/><path d="M${w / 2 - 26} ${f(h * 0.1)}h52v${f(h * 0.3)}a26 26 0 0 1 -52 0z" fill="${light(base, 0.1)}" stroke="${edge}" stroke-width="2.5"/>${stitch(`M${w / 2 - 19} ${f(h * 0.12)}v${f(h * 0.28)}a19 19 0 0 0 38 0v${f(-h * 0.28)}`, thread)}
<rect x="${w / 2 - 15}" y="${f(h * 0.34)}" width="30" height="36" rx="5" fill="url(#brassR)" stroke="#5E4415" stroke-width="1.5"/><circle cx="${w / 2}" cy="${f(h * 0.34 + 14)}" r="4" fill="#4A3510"/><path d="M${w / 2} ${f(h * 0.34 + 14)}v11" stroke="#4A3510" stroke-width="3.4" stroke-linecap="round"/>
${tab(x1, h * 0.04, 38, 62)}${tab(x2, h * 0.04, 38, 62)}${handleArt(0, 0)}${stud(x1, h * 0.16 + 12, 4)}${stud(x2, h * 0.16 + 12, 4)}
${ring(w * 0.05, h * 0.1, 9, 4)}${ring(w * 0.95, h * 0.1, 9, 4)}${emboss(w * 0.5, h * 0.82, 0.2)}${rim}`;
      break;
    }
    case "saya": {
      const x1 = w * 0.27;
      const x2 = w * 0.73;
      const weave = `<g clip-path="url(#${p}c)"><rect width="${w}" height="${h}" fill="url(#${p}w)"/><path d="M${f(w * 0.3)} ${f(h * 0.1)}C${f(w * 0.27)} ${f(h * 0.3)} ${f(w * 0.34)} ${f(h * 0.5)} ${f(w * 0.3)} ${f(h * 0.7)}M${f(w * 0.74)} ${f(h * 0.16)}C${f(w * 0.78)} ${f(h * 0.35)} ${f(w * 0.69)} ${f(h * 0.5)} ${f(w * 0.72)} ${f(h * 0.7)}" stroke="#05070D" stroke-width="26" fill="none" opacity=".1" filter="url(#soft)"/><rect y="${f(h * 0.72)}" width="${w}" height="${f(h * 0.28)}" fill="${trim}"/><path d="M0 ${f(h * 0.72)}H${w}" stroke="${dark(trim, 0.5)}" stroke-width="4"/>${stitch(`M0 ${f(h * 0.72 + 12)}H${w}`, light(trim, 0.5))}${stitch(`M0 ${f(h * 0.06)}Q${w / 2} ${f(h * 0.095)} ${w} ${f(h * 0.06)}`, colorId === "milk" ? C.accent : thread)}</g>`;
      const strapDown = (x: number) =>
        `<rect x="${f(x - 14)}" y="${f(h * 0.05)}" width="28" height="${f(h * 0.68)}" fill="${trim}" stroke="${dark(trim, 0.5)}" stroke-width="2.5"/>${stitch(`M${f(x - 8)} ${f(h * 0.07)}V${f(h * 0.71)}M${f(x + 8)} ${f(h * 0.07)}V${f(h * 0.71)}`, light(trim, 0.5), 'opacity=".8"')}`;
      art = `${handleArt(16, 0.35)}${shell}${weave}${strapDown(x1)}${strapDown(x2)}${shade}${handleArt(0, 0)}${stud(x1, h * 0.2, 6)}${stud(x2, h * 0.2, 6)}
<g transform="translate(${f(w / 2 - 168 * 0.62)} ${f(h * 0.45 - 120 * 0.62)}) scale(.62)" fill="${colorId === "milk" ? C.accent : light(base, 0.75)}">${logo.wordmarkLetters.map((d) => `<path d="${d}"/>`).join("")}<path d="${logo.handlePathD}" transform="${logo.HANDLE_TRANSFORM}" fill="none" stroke="${colorId === "milk" ? C.accent : light(base, 0.75)}" stroke-width="11" stroke-linecap="round"/></g>${rim}`;
      break;
    }
    case "alma": {
      const sx1 = w * 0.33;
      const sx2 = w * 0.67;
      const pocket = `M${f(w * 0.15)} ${f(h * 0.62)}H${f(w * 0.85)}V${f(h * 0.88)}Q${f(w * 0.85)} ${f(h * 0.93)} ${f(w * 0.8)} ${f(h * 0.93)}H${f(w * 0.2)}Q${f(w * 0.15)} ${f(h * 0.93)} ${f(w * 0.15)} ${f(h * 0.88)}Z`;
      const fl = `M0 ${f(h * 0.4)}C${f(w * 0.1)} ${f(h * 0.52)} ${f(w * 0.9)} ${f(h * 0.52)} ${w} ${f(h * 0.4)}`;
      art = `${handleArt(0, 0)}${shell}${stitch(body, thread, insetBody(10))}<path d="${pocket}" fill="#05070D" opacity=".35" transform="translate(0 7)" filter="url(#soft2)"/><path d="${pocket}" fill="url(#${p}f)" stroke="${edge}" stroke-width="3"/>${stitch(pocket, thread, `transform="translate(${f(w * 0.5 * 0.05)} ${f(h * 0.775 * 0.05)}) scale(.95)"`)}${shade}
<g clip-path="url(#${p}c)"><path d="${closedFlap(fl)}" fill="#05070D" opacity=".5" transform="translate(0 13)" filter="url(#soft2)"/><path d="${closedFlap(fl)}" fill="url(#${p}f)"/><path d="${closedFlap(fl)}" fill="url(#${p}s)" opacity=".8"/><path d="${fl}" fill="none" stroke="${edge}" stroke-width="5"/>${stitch(fl, thread, 'transform="translate(0 -12)"')}</g>
${tab(sx1, h * 0.3, 42, h * 0.42)}${tab(sx2, h * 0.3, 42, h * 0.42)}${buckle(sx1, h * 0.58, 58, 38)}${buckle(sx2, h * 0.58, 58, 38)}
${emboss(w / 2, h * 0.2, 0.24)}${rim}`;
      break;
    }
    case "arna": {
      const x1 = w * 0.27;
      const x2 = w * 0.73;
      const belt = (x: number) =>
        `<rect x="${f(x - 17)}" y="${f(h * 0.1)}" width="34" height="${f(h * 0.9)}" fill="${dark(base, 0.14)}" stroke="${edge}" stroke-width="2.5"/>${stitch(`M${f(x - 10)} ${f(h * 0.12)}V${f(h * 0.98)}M${f(x + 10)} ${f(h * 0.12)}V${f(h * 0.98)}`, thread, 'opacity=".8"')}`;
      art = `${handleArt(10, 0.35)}${shell}
<g clip-path="url(#${p}c)"><path d="M0 ${f(h * 0.08)}H${w}" stroke="${edge}" stroke-width="12"/><path d="M0 ${f(h * 0.08)}H${w}" stroke="url(#brass)" stroke-width="5" stroke-dasharray="4 3"/><path d="M0 ${f(h * 0.76)}Q${w / 2} ${f(h * 0.7)} ${w} ${f(h * 0.76)}V${h}H0Z" fill="${dark(base, 0.3)}" stroke="${edge}" stroke-width="3"/>${stitch(`M0 ${f(h * 0.79)}Q${w / 2} ${f(h * 0.73)} ${w} ${f(h * 0.79)}`, thread)}${belt(x1)}${belt(x2)}</g>${shade}${handleArt(0, 0)}
${stud(x1, h * 0.22, 7)}${stud(x2, h * 0.22, 7)}${stud(x1, h * 0.66, 5)}${stud(x2, h * 0.66, 5)}${ring(w * 0.035, h * 0.16, 11)}${ring(w * 0.965, h * 0.16, 11)}
<path d="M${f(x2 + 30)} ${f(h * 0.08)}l7 46" stroke="${dark(base, 0.3)}" stroke-width="7" stroke-linecap="round"/><rect x="${f(x2 + 20)}" y="${f(h * 0.08 + 44)}" width="36" height="62" rx="10" fill="${LEATHER.cobalt}" stroke="${dark(LEATHER.cobalt!, 0.5)}" stroke-width="2" transform="rotate(-7 ${f(x2 + 38)} ${f(h * 0.08 + 44)})"/>
${emboss(w / 2, h * 0.42, 0.34)}${rim}`;
      break;
    }
  }
  const weaveDef = canvasBag
    ? `<pattern id="${p}w" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 2H8M0 6H8" stroke="#05070D" stroke-opacity=".07" stroke-width="1.6"/><path d="M2 0V8M6 0V8" stroke="#fff" stroke-opacity=".22" stroke-width="1.6"/></pattern>`
    : "";
  return { defs: defs + weaveDef, art };
}

const SHARED = `<linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6E3A8"/><stop offset=".45" stop-color="#C9A04A"/><stop offset=".6" stop-color="#FFF2C6"/><stop offset="1" stop-color="#8F6A22"/></linearGradient>
<radialGradient id="brassR" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFF3CF"/><stop offset=".4" stop-color="#D9B45E"/><stop offset="1" stop-color="#8A6420"/></radialGradient>
<filter id="soft" x="-60%" y="-90%" width="220%" height="280%"><feGaussianBlur stdDeviation="26"/></filter>
<filter id="soft2" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>`;

function mainSvg(bag: Bag, colorId: string) {
  const w = bag.dims.width * U;
  const h = bag.dims.height * U;
  const pad = w / 18;
  const drop = (bag.dims.handleDrop ?? 0) * U;
  const top = pad + (drop ? drop + 24 : 0);
  const vw = w + 2 * pad;
  const vh = top + h + pad;
  const { defs, art } = drawBag(bag, colorId, "a");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(vw)} ${f(vh)}" width="${f(vw)}" height="${f(vh)}" data-body="${[pad, top, w, h].map(f).join(" ")}"><defs>${SHARED}${defs}</defs><g transform="translate(${f(pad)} ${f(top)})">${art}</g></svg>`;
  const r4 = (v: number) => Math.round(v * 10000) / 10000;
  return {
    svg,
    body: {
      left: r4(pad / vw),
      right: r4((pad + w) / vw),
      top: r4(top / vh),
      bottom: r4((top + h) / vh),
    },
  };
}

const SW = 1600;
const SH = 2000;

/** Длинный ремень: в кадре уходит вверх дугой. */
function longStrap(bag: Bag, colorId: string, s: number): string {
  if (!["nur", "leya", "arna"].includes(bag.slug) || bag.slug !== "nur")
    return "";
  const w = bag.dims.width * U;
  const h = bag.dims.height * U;
  const c = LEATHER[colorId]!;
  const d = `M${f(w * 0.075)} ${f(h * 0.08)}C${f(-w * 0.25)} ${f(-h * 2.3)} ${f(w * 1.2)} ${f(-h * 2.5)} ${f(w * 0.925)} ${f(h * 0.08)}`;
  void s;
  return `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="${dark(c, 0.55)}" stroke-width="15"/><path d="${d}" stroke="${c}" stroke-width="10.5"/><path d="${d}" stroke="${light(c, 0.55)}" stroke-width="2" stroke-dasharray="8 5"/></g>`;
}

function stage(wall: string, floor: string, horizon: number): string {
  return `<defs><linearGradient id="wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${light(wall, 0.35)}"/><stop offset="1" stop-color="${wall}"/></linearGradient><linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark(floor, 0.08)}"/><stop offset=".4" stop-color="${floor}"/><stop offset="1" stop-color="${light(floor, 0.2)}"/></linearGradient></defs><rect width="${SW}" height="${SH}" fill="url(#wall)"/><rect y="${horizon}" width="${SW}" height="${SH - horizon}" fill="url(#floor)"/>`;
}

function shadow(x: number, y: number, w: number): string {
  return `<ellipse cx="${f(x + w * 0.56)}" cy="${f(y + 6)}" rx="${f(w * 0.6)}" ry="34" fill="#0A0C14" opacity=".3" filter="url(#soft)"/><ellipse cx="${f(x + w * 0.5)}" cy="${f(y)}" rx="${f(w * 0.47)}" ry="11" fill="#0A0C14" opacity=".55" filter="url(#soft2)"/>`;
}

const open = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SW} ${SH}" width="${SW}" height="${SH}">`;

function fit(bag: Bag, maxW: number, maxH: number) {
  const w = bag.dims.width * U;
  const h = bag.dims.height * U;
  const drop = bag.slug === "nur" ? h * 1.75 : (bag.dims.handleDrop ?? 0) * U;
  return { w, h, drop, s: Math.min(maxW / w, maxH / (h + drop)) };
}

function sceneSvg(bag: Bag, sc: Scene): string {
  const { w, h, drop, s } = fit(bag, 1080, 1300);
  const total = (h + drop) * s;
  const floorY = Math.min(1620, 1000 + total / 2 + 90);
  const x = (SW - w * s) / 2;
  const y = floorY - h * s;
  const { defs, art } = drawBag(bag, sc.main, "a");
  // Окно света на стене — намёк на мастерскую.
  const window_ = `<g fill="#fff" opacity=".22" transform="translate(150 120) skewY(14)"><rect width="330" height="560"/><rect x="360" width="330" height="560"/><rect y="590" width="330" height="360"/><rect x="360" y="590" width="330" height="360"/></g>`;
  return `${open}<defs>${SHARED}${defs}</defs>${stage(sc.wall, sc.floor, floorY - 130)}<g filter="url(#soft2)">${window_}</g>${shadow(x, floorY, w * s)}<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">${longStrap(bag, sc.main, s)}${art}</g></svg>`;
}

function detailSvg(bag: Bag, sc: Scene): string {
  const { w, h } = fit(bag, 1, 1);
  const s = Math.max(2300 / w, 1500 / h);
  const x = SW / 2 - sc.focus[0] * w * s;
  const y = SH / 2 - sc.focus[1] * h * s;
  const { defs, art } = drawBag(bag, sc.main, "a");
  return `${open}<defs>${SHARED}${defs}</defs>${stage(sc.detailWall, sc.detailWall, SH)}<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">${longStrap(bag, sc.main, s)}${art}</g></svg>`;
}

function duoSvg(bag: Bag, sc: Scene): string {
  const { w, h, drop, s } = fit(bag, 860, 960);
  const a = drawBag(bag, sc.main, "a");
  const b = drawBag(bag, sc.variants[0]!, "b");
  const front = 1480 + Math.min(120, (drop * s) / 6);
  const back = front - 190;
  const bs = s * 0.92;
  const xa = 110;
  const xb = SW - w * bs - 110;
  return `${open}<defs>${SHARED}${a.defs}${b.defs}</defs>${stage(C.paper2, "#DDD7CC", back - 110)}${shadow(xb, back, w * bs)}<g transform="translate(${f(xb)} ${f(back - h * bs)}) scale(${f(bs)})">${longStrap(bag, sc.variants[0]!, bs)}${b.art}</g>${shadow(xa, front, w * s)}<g transform="translate(${f(xa)} ${f(front - h * s)}) scale(${f(s)})">${longStrap(bag, sc.main, s)}${a.art}</g></svg>`;
}

const root = new URL("../public/", import.meta.url);
const write = (path: string, data: string) =>
  writeFileSync(new URL(path, root), data.replace(/\n/g, ""));

const productsUrl = new URL("../src/data/products.ts", import.meta.url);
let source = readFileSync(productsUrl, "utf8");
for (const bag of products) {
  const sc = SCENES[bag.slug];
  if (!sc) continue; // настоящие товары не трогаем
  mkdirSync(new URL(`data/bags/${bag.slug}/`, root), { recursive: true });
  const main = mainSvg(bag, sc.main);
  write(`data/bags/${bag.slug}/main.svg`, main.svg);
  for (const v of sc.variants)
    write(`data/bags/${bag.slug}/main-${v}.svg`, mainSvg(bag, v).svg);
  write(`data/bags/${bag.slug}/01.svg`, sceneSvg(bag, sc));
  write(`data/bags/${bag.slug}/02.svg`, detailSvg(bag, sc));
  write(`data/bags/${bag.slug}/03.svg`, duoSvg(bag, sc));
  const { left, right, top, bottom } = main.body;
  // cutoutBody демо-сумок держим в синхроне с рисунком.
  source = source.replace(
    new RegExp(
      `(cutout: dir\\("${bag.slug}", "main\\.svg"\\),\\s*cutoutBody: )\\{[^}]*\\}`,
    ),
    `$1{ left: ${left}, right: ${right}, top: ${top}, bottom: ${bottom} }`,
  );
}
writeFileSync(productsUrl, source);

/* ---------- Логотип ---------- */
const letters = logo.wordmarkLetters.map((d) => `<path d="${d}"/>`).join("");
const wordmark = (c: string) =>
  `<g fill="${c}">${letters}</g><path d="${logo.handlePathD}" transform="${logo.HANDLE_TRANSFORM}" fill="none" stroke="${c}" stroke-width="10.5" stroke-linecap="round"/>`;
const mono = (c: string, letter: string) =>
  `<path d="${logo.monogramHandle}" fill="none" stroke="${c}" stroke-width="${logo.MONOGRAM_STROKE}" stroke-linecap="round"/><path d="${logo.monogramBody}" fill="${c}"/><path d="${logo.monogramLetter}" fill="${letter}" transform="${logo.MONOGRAM_LETTER_TRANSFORM}"/>`;
write(
  "brand/logo.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${logo.WORDMARK_VIEWBOX}">${wordmark(C.accent)}</svg>`,
);
write(
  "brand/monogram.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${mono(C.accent, C.paper)}</svg>`,
);
write(
  "brand/favicon.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" rx="44" fill="${C.paper}"/><g transform="translate(14 10) scale(.86)">${mono(C.accent, C.paper)}</g></svg>`,
);
write(
  "brand/seal.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="93.6" fill="none" stroke="${C.accent}" stroke-width="1.4"/><circle cx="100" cy="100" r="57.3" fill="${C.accent}"/><g fill-rule="evenodd" transform="${logo.SEAL_TRANSFORM}"><path d="${logo.sealText}" fill="${C.accent}"/><path d="${logo.sealWord}" fill="${C.paper}"/></g></svg>`,
);
console.log("art: ok");
