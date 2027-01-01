import { describe, expect, it } from "vitest";
import {
  anchorY,
  bagTopCm,
  clampAboveFloor,
  cmToPx,
  imageBoxForBody,
  pxPerCmFromPhoto,
  pxPerCmFromStage,
  sizeClass,
} from "./scale";

const dims = { width: 30, height: 20, depth: 8 };

describe("scale", () => {
  it("переводит сантиметры в пиксели через единый коэффициент", () => {
    const k = pxPerCmFromStage(800);
    expect(k).toBe(4);
    expect(cmToPx(29.7, k)).toBeCloseTo(118.8);
    expect(pxPerCmFromStage(500, 100)).toBe(5);
    expect(() => pxPerCmFromStage(500, 0)).toThrow(RangeError);
  });

  it("сумка 30 см и человек 165 см остаются пропорциональны при любой сцене", () => {
    for (const h of [320, 700, 1100]) {
      const k = pxPerCmFromStage(h);
      expect(cmToPx(30, k) / cmToPx(165, k)).toBeCloseTo(30 / 165);
    }
  });

  it("калибрует масштаб по фото, в том числе с наклоном", () => {
    expect(pxPerCmFromPhoto({ x: 0, y: 0 }, { x: 0, y: 825 }, 165)).toBe(5);
    expect(pxPerCmFromPhoto({ x: 0, y: 0 }, { x: 300, y: 400 }, 100)).toBe(5);
    expect(() => pxPerCmFromPhoto({ x: 0, y: 0 }, { x: 0, y: 1 }, 0)).toThrow();
  });

  it("считает точки крепления от пола", () => {
    expect(anchorY("shoulder", 100)).toBeCloseTo(82);
    expect(anchorY("hip", 200)).toBeCloseTo(106);
    expect(anchorY("wrist", 165)).toBeCloseTo(79.2);
  });

  it("ставит верх сумки по способу ношения", () => {
    expect(bagTopCm({ ...dims, handleDrop: 12 }, "hand", 100)).toBeCloseTo(36);
    expect(bagTopCm({ ...dims, strapDrop: 30 }, "shoulder", 100)).toBeCloseTo(
      52,
    );
    expect(bagTopCm(dims, "crossbody", 100)).toBeCloseTo(63);
  });

  it("не опускает сумку ниже пола", () => {
    expect(clampAboveFloor(30, 40)).toBe(40);
    expect(clampAboveFloor(60, 40)).toBe(60);
  });

  it("растягивает картинку так, чтобы корпус занял точный размер", () => {
    const f = { left: 0.1, right: 0.9, top: 0.4, bottom: 0.9 };
    const box = imageBoxForBody({ x: 50, y: 60, width: 80, height: 50 }, f);
    expect(box.width * (f.right - f.left)).toBeCloseTo(80);
    expect(box.height * (f.bottom - f.top)).toBeCloseTo(50);
    expect(box.x + f.left * box.width).toBeCloseTo(50);
    expect(box.y + f.top * box.height).toBeCloseTo(60);
  });

  it("делит сумки на S / M / L с границами 22 и 32", () => {
    const of = (width: number) => sizeClass({ dims: { ...dims, width } });
    expect([21.9, 22, 32, 32.1].map(of)).toEqual(["S", "M", "M", "L"]);
  });
});
