import { describe, expect, it } from "vitest";
import {
  alphaBounds,
  bodyFractions,
  cleanMask,
  erodeAlpha,
  featherAlpha,
  floodFillBackground,
  guessBody,
  opaqueShare,
} from "./cutout";

type Rgb = [number, number, number];

function scene(w: number, h: number, color: (x: number, y: number) => Rgb) {
  const px = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) px.set([...color(x, y), 255], (y * w + x) * 4);
  return px;
}
const inBox = (x: number, y: number) => x >= 3 && x < 8 && y >= 2 && y < 9;

describe("alphaBounds", () => {
  it("находит прямоугольник и не считает почти прозрачное", () => {
    const a = new Uint8ClampedArray(100);
    a[0] = 10;
    a[2 * 10 + 3] = 255;
    a[5 * 10 + 7] = 200;
    expect(alphaBounds(a, 10, 10)).toEqual({
      left: 3,
      top: 2,
      right: 8,
      bottom: 6,
    });
  });
  it("пустая маска и полная маска", () => {
    expect(alphaBounds(new Uint8ClampedArray(9), 3, 3)).toBeNull();
    expect(alphaBounds(new Uint8ClampedArray(9).fill(255), 3, 3)).toEqual({
      left: 0,
      top: 0,
      right: 3,
      bottom: 3,
    });
  });
});

describe("bodyFractions", () => {
  it("считает доли относительно обрезанной картинки", () => {
    expect(
      bodyFractions(
        { left: 20, right: 100, top: 60, bottom: 110 },
        { left: 10, right: 110, top: 10, bottom: 110 },
      ),
    ).toEqual({ left: 0.1, right: 0.9, top: 0.5, bottom: 1 });
  });
  it("не выходит за 0..1 и не принимает пустую картинку", () => {
    const img = { left: 0, right: 10, top: 0, bottom: 10 };
    expect(
      bodyFractions({ left: -5, right: 50, top: 0, bottom: 10 }, img),
    ).toEqual({ left: 0, right: 1, top: 0, bottom: 1 });
    expect(() =>
      bodyFractions(img, { left: 1, right: 1, top: 0, bottom: 1 }),
    ).toThrow(RangeError);
  });
});

describe("floodFillBackground", () => {
  it("убирает фон и оставляет сумку", () => {
    const px = scene(12, 12, (x, y) =>
      inBox(x, y) ? [0, 71, 171] : [240, 238, 235],
    );
    const a = floodFillBackground(px, 12, 12, 30);
    expect(alphaBounds(a, 12, 12)).toEqual({
      left: 3,
      top: 2,
      right: 8,
      bottom: 9,
    });
    expect(opaqueShare(a)).toBeCloseTo(35 / 144);
  });
  it("не трогает пятно цвета фона внутри сумки", () => {
    const px = scene(12, 12, (x, y) =>
      inBox(x, y) && !(x === 5 && y === 5) ? [20, 20, 20] : [255, 255, 255],
    );
    expect(floodFillBackground(px, 12, 12, 30)[5 * 12 + 5]).toBe(255);
  });
  it("проходит по плавному градиенту фона", () => {
    const px = scene(60, 10, (x, y) => {
      const v = 250 - (x < 30 ? x : 59 - x);
      return y > 3 && y < 7 && x > 25 && x < 34 ? [10, 20, 90] : [v, v, v];
    });
    const b = alphaBounds(floodFillBackground(px, 60, 10, 30), 60, 10);
    expect(b).toEqual({ left: 26, top: 4, right: 34, bottom: 7 });
  });
  it("прозрачные углы после поворота считает фоном", () => {
    const px = scene(12, 12, (x, y) =>
      inBox(x, y) ? [0, 0, 0] : [255, 255, 255],
    );
    px[3] = 0;
    expect(alphaBounds(floodFillBackground(px, 12, 12, 30), 12, 12)?.left).toBe(
      3,
    );
  });
});

describe("чистка маски", () => {
  const W = 60;
  const clean = (x: number, y: number) =>
    x >= 20 && x < 50 && y >= 20 && y < 50;
  it("убирает крапинки и шум, заливает дырку, не трогает мягкий край", () => {
    const a = Uint8ClampedArray.from({ length: W * W }, (_, i) =>
      clean(i % W, Math.floor(i / W)) ? 255 : 0,
    );
    a[3 * W + 3] = 255; // яркая крапинка
    a[55 * W + 5] = 60; // слабый шум
    a[35 * W + 35] = 0; // дырка
    a[30 * W + 19] = 90; // мягкий край
    const out = cleanMask(a, W, W);
    expect([
      out[3 * W + 3],
      out[55 * W + 5],
      out[35 * W + 35],
      out[30 * W + 19],
    ]).toEqual([0, 0, 255, 90]);
    expect(alphaBounds(out, W, W)).toEqual({
      left: 19,
      top: 20,
      right: 50,
      bottom: 50,
    });
  });
  it("убирает фон внутри ручки", () => {
    const ring = (x: number, y: number) =>
      clean(x, y) && !(x >= 28 && x < 42 && y >= 24 && y < 34);
    const px = scene(W, W, (x, y) =>
      ring(x, y) ? [30, 30, 90] : [240, 240, 240],
    );
    const a = floodFillBackground(px, W, W, 30);
    expect(a[28 * W + 35]).toBe(0);
    expect(a[40 * W + 35]).toBe(255);
  });
});

describe("края маски", () => {
  const full = (x: number, y: number) =>
    x > 1 && x < 8 && y > 1 && y < 8 ? 255 : 0;
  const mask = Uint8ClampedArray.from({ length: 100 }, (_, i) =>
    full(i % 10, Math.floor(i / 10)),
  );
  it("ореол сжимает маску на заданное число пикселей", () => {
    expect(alphaBounds(erodeAlpha(mask, 10, 10, 1), 10, 10)).toEqual({
      left: 3,
      top: 3,
      right: 7,
      bottom: 7,
    });
    expect(erodeAlpha(mask, 10, 10, 0)).toEqual(mask);
  });
  it("сглаживание даёт полутона на краю и не трогает середину", () => {
    const a = featherAlpha(mask, 10, 10, 1);
    expect(a[5 * 10 + 5]).toBe(255);
    expect(a[5 * 10 + 1]).toBe(85);
    expect(a[5 * 10 + 2]).toBe(170);
  });
  it("угадывает верх корпуса под тонкими ручками", () => {
    const bag = Uint8ClampedArray.from({ length: 200 }, (_, i) => {
      const x = i % 10;
      const y = Math.floor(i / 10);
      return y >= 8 ? 255 : x === 3 || x === 6 ? 255 : 0;
    });
    const bounds = alphaBounds(bag, 10, 20)!;
    expect(guessBody(bag, 10, { ...bounds, left: 0, right: 10 }).top).toBe(8);
  });
});
