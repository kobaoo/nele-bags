import { describe, expect, it } from "vitest";
import { products } from "@/data/products";
import { decodeFitUrl, encodeFitUrl } from "./fitUrl";
import { personPoses, POSE_IDS } from "./personShape";
import {
  bagPosition,
  bodyBox,
  catalogBag,
  compareLayout,
  customBag,
  floorSlot,
  isOverBag,
} from "./stage";

describe("stage", () => {
  it("ни одна сумка каталога не проваливается под пол при любом росте", () => {
    for (const p of products)
      for (const wear of p.wear)
        for (const h of [145, 165, 195])
          expect(bagPosition(catalogBag(p), wear, h).y).toBeGreaterThanOrEqual(
            0,
          );
  });

  it("сумка в руке: верх ручки ровно в кисти", () => {
    const bag = customBag(
      "tote",
      { width: 30, height: 20, depth: 10, handleDrop: 12 },
      "",
    );
    const pos = bagPosition(bag, "hand", 165);
    expect(pos.y + 20 + 12).toBeCloseTo(165 * 0.48);
  });

  it("в любой позе ручка висит на руке, а сумка не уходит под пол", () => {
    for (const pose of POSE_IDS) {
      const { hand } = personPoses[pose];
      const bag = customBag(
        "tote",
        { width: 30, height: 20, depth: 10, handleDrop: 12 },
        "",
      );
      const pos = bagPosition(bag, "hand", 165, pose);
      expect(pos.x).toBeCloseTo(165 * hand.x);
      expect(pos.y + 20 + 12).toBeCloseTo(165 * hand.y);
      for (const p of products)
        for (const wear of p.wear)
          expect(
            bagPosition(catalogBag(p), wear, 145, pose).y,
          ).toBeGreaterThanOrEqual(0);
    }
  });

  it("поза не меняет высоту сумки на плече и кросс-боди", () => {
    const bag = customBag("tote", { width: 30, height: 20, depth: 10 }, "");
    for (const pose of POSE_IDS)
      for (const wear of ["shoulder", "crossbody"] as const)
        expect(bagPosition(bag, wear, 165, pose)).toEqual(
          bagPosition(bag, wear, 165),
        );
  });

  it("корпус в пикселях равен размеру в см × коэффициент", () => {
    const box = bodyBox(
      { width: 30, height: 20, depth: 8 },
      { x: 0, y: 10 },
      4,
      200,
      800,
    );
    expect(box).toEqual({ x: 140, y: 680, width: 120, height: 80 });
  });

  it("предметы на полу не накладываются", () => {
    const placed: { x: number; width: number }[] = [];
    for (const width of [7, 21, 30, 13]) {
      const x = floorSlot(placed, width, 130);
      for (const p of placed)
        expect(Math.abs(p.x - x)).toBeGreaterThan((p.width + width) / 2);
      placed.push({ x, width });
    }
  });

  it("сравнение: сумки не пересекаются, на узкой сцене человек уходит на фон", () => {
    const widths = [34, 26, 40];
    for (const [stage, behind] of [
      [300, false],
      [170, true],
    ] as const) {
      const l = compareLayout(widths, stage, 14);
      expect(l.personBehind).toBe(behind);
      l.centers.forEach((c, i) => {
        expect(c + widths[i]! / 2).toBeLessThanOrEqual(stage);
        if (i)
          expect(c - l.centers[i - 1]!).toBeGreaterThan(
            (widths[i]! + widths[i - 1]!) / 2,
          );
      });
    }
  });

  it("определяет предмет над сумкой", () => {
    const bag = { width: 30, height: 20, depth: 8 };
    const item = { width: 7, height: 14, depth: 1 };
    expect(isOverBag({ ...item, x: 5, y: 12 }, bag, { x: 0, y: 10 })).toBe(
      true,
    );
    expect(isOverBag({ ...item, x: 50, y: 12 }, bag, { x: 0, y: 10 })).toBe(
      false,
    );
  });
});

describe("fitUrl", () => {
  it("пишет ссылку из брифа", () => {
    expect(encodeFitUrl({ bag: "mira", height: 168, wear: "shoulder" })).toBe(
      "bag=mira&h=168&wear=shoulder",
    );
  });
  it("читает то, что записала", () => {
    const state = {
      custom: {
        type: "tote" as const,
        width: 28.5,
        height: 22,
        depth: 10,
        strapDrop: 30,
      },
      height: 170,
      wear: "hand" as const,
      items: ["phone" as const, "a4" as const],
      compare: ["mira", "dana"],
    };
    expect(decodeFitUrl(encodeFitUrl(state))).toEqual(state);
  });
  it("отбрасывает мусор", () => {
    expect(
      decodeFitUrl("type=tote&size=900x1x1&h=20&wear=head&items=car"),
    ).toEqual({});
    expect(decodeFitUrl("type=tote&size=20")).toEqual({});
  });

  it("поза кодируется в ссылке, неизвестная отбрасывается", () => {
    expect(encodeFitUrl({ height: 165, pose: "walk" })).toBe("h=165&pose=walk");
    expect(encodeFitUrl({ height: 165, pose: "stand" })).toBe("h=165");
    expect(decodeFitUrl("pose=walk").pose).toBe("walk");
    expect(decodeFitUrl("pose=toString").pose).toBeUndefined();
  });
});
