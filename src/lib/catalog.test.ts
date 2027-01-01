import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { products } from "@/data/products";
import {
  applyFilters,
  filtersToQuery,
  parseFilters,
  similarBags,
} from "./catalog";
import { orderText, whatsappUrl } from "./order";

const colors = ["Кобальт", "Чернила"];
const parse = (s: string) => parseFilters(new URLSearchParams(s), colors);

describe("каталог", () => {
  it("фильтры читаются из URL и пишутся обратно", () => {
    const f = parse("type=tote&size=M,L&color=Кобальт&min=40000&sort=cheap");
    expect(parse(filtersToQuery(f))).toEqual(f);
    expect(filtersToQuery(parse("type=car&size=XXL&min=abc"))).toBe("");
  });
  it("фильтрует и сортирует", () => {
    const got = applyFilters(products, parse("type=tote&size=M"));
    expect(got.map((b) => b.slug)).toEqual(["dana"]);
    const prices = applyFilters(products, parse("sort=cheap")).map(
      (b) => b.price,
    );
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
  it("похожие не включают саму сумку", () => {
    for (const b of products) {
      const s = similarBags(products, b);
      expect(s).toHaveLength(3);
      expect(s).not.toContain(b);
    }
  });
});

describe("файлы товаров", () => {
  it("все картинки существуют, корпус на рисунке совпадает с cutoutBody и размерами", () => {
    for (const b of products) {
      const files = [
        b.cutout,
        ...b.images,
        ...b.colors.flatMap((c) => c.image ?? []),
      ];
      for (const f of files) expect(existsSync(`public${f}`), f).toBe(true);
      if (b.cutout.endsWith(".png") && b.cutoutBody) {
        // IHDR: ширина и высота PNG. Корпус на фото не должен искажаться в Примерочной.
        const png = readFileSync(`public${b.cutout}`);
        const { left, right, top, bottom } = b.cutoutBody;
        const ratio =
          ((right - left) * png.readUInt32BE(16)) /
          ((bottom - top) * png.readUInt32BE(20));
        expect(
          Math.abs(ratio / (b.dims.width / b.dims.height) - 1),
          b.slug,
        ).toBeLessThan(0.04);
      }
      if (!b.cutout.endsWith(".svg") || !b.cutoutBody) continue;
      const svg = readFileSync(`public${b.cutout}`, "utf8");
      const nums = (re: RegExp) =>
        (re.exec(svg)?.[1] ?? "").split(" ").map(Number);
      const [, , vw = 0, vh = 0] = nums(/viewBox="([^"]+)"/);
      const [x = 0, y = 0, w = 0, h = 0] = nums(/data-body="([^"]+)"/);
      expect(w / h).toBeCloseTo(b.dims.width / b.dims.height, 4);
      expect(b.cutoutBody.left).toBeCloseTo(x / vw, 3);
      expect(b.cutoutBody.right).toBeCloseTo((x + w) / vw, 3);
      expect(b.cutoutBody.top).toBeCloseTo(y / vh, 3);
      expect(b.cutoutBody.bottom).toBeCloseTo((y + h) / vh, 3);
    }
  });
});

describe("заказ", () => {
  it("собирает текст для WhatsApp", () => {
    const text = orderText(
      [
        { slug: "mira", color: "Олива", qty: 2 },
        { slug: "снята", color: "", qty: 1 },
      ],
      {
        name: " Айгерим ",
        phone: "+7 (701) 234-56-78",
        city: "",
        delivery: "pickup",
        comment: "",
      },
    ).replace(/\u00a0/g, " ");
    expect(text).toContain("1. Мира (Олива), 2 шт., 85 800 ₸");
    expect(text).toContain("Итого: 85 800 ₸");
    expect(text).toContain("Город: Астана");
    expect(text).not.toContain("снята");
    expect(whatsappUrl("a б\n")).toBe(
      "https://wa.me/77000000000?text=a%20%D0%B1%0A",
    );
  });

  it("доставка по Астане и в другой город", () => {
    const form = { name: "А", phone: "", city: " Алматы ", comment: "" };
    const astana = orderText([], { ...form, delivery: "courier" });
    expect(astana).toContain("Получение: Доставка по Астане\nГород: Астана");
    const other = orderText([], { ...form, delivery: "shipping" });
    expect(other).toContain("Город: Алматы");
  });
});
