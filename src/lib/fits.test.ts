import { describe, expect, it } from "vitest";
import { getRefObject } from "@/data/refObjects";
import { fitsInside } from "./fits";

describe("fitsInside", () => {
  it("учитывает швы: граничные значения входят, на миллиметр больше — нет", () => {
    const bag = { width: 23, height: 30.7, depth: 1 };
    expect(fitsInside({ width: 21, height: 29.7, depth: 1 }, bag)).toBe(true);
    expect(fitsInside({ width: 21.1, height: 29.7, depth: 1 }, bag)).toBe(
      false,
    );
    expect(fitsInside({ width: 21, height: 29.8, depth: 1 }, bag)).toBe(false);
  });

  it("пробует повернуть предмет на 90°", () => {
    const wide = { width: 34, height: 23, depth: 5 };
    expect(fitsInside({ width: 21, height: 30, depth: 1 }, wide)).toBe(true);
    expect(fitsInside({ width: 23, height: 30, depth: 1 }, wide)).toBe(false);
  });

  it("отсекает предмет толще сумки", () => {
    const flat = { width: 40, height: 40, depth: 4 };
    expect(fitsInside(getRefObject("bottle"), flat)).toBe(false);
    expect(fitsInside(getRefObject("phone"), flat)).toBe(true);
  });

  it("ноутбук 13″: тоут — да, клатч — нет", () => {
    const laptop = getRefObject("laptop");
    expect(fitsInside(laptop, { width: 34, height: 28, depth: 12 })).toBe(true);
    expect(fitsInside(laptop, { width: 20, height: 12, depth: 4 })).toBe(false);
  });
});
