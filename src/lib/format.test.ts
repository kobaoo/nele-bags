import { describe, expect, it } from "vitest";
import { formatPhone, formatPrice, isPhoneComplete, plural } from "./format";

describe("format", () => {
  it("форматирует цену", () => {
    expect(formatPrice(24900).replace(/\u00a0/g, " ")).toBe("24 900 ₸");
    expect(formatPrice(1249000).replace(/\u00a0/g, " ")).toBe("1 249 000 ₸");
  });
  it("маска телефона понимает 8, +7 и 10 цифр", () => {
    for (const v of [
      "87012345678",
      "+77012345678",
      "77012345678",
      "7012345678",
    ]) {
      expect(formatPhone(v)).toBe("+7 (701) 234-56-78");
    }
    expect(formatPhone("+7")).toBe("");
    expect(isPhoneComplete(formatPhone("870123456"))).toBe(false);
  });
  it("склоняет", () => {
    const f: [string, string, string] = ["сумка", "сумки", "сумок"];
    expect([1, 3, 5, 11, 21].map((n) => plural(n, f))).toEqual([
      "сумка",
      "сумки",
      "сумок",
      "сумок",
      "сумка",
    ]);
  });
});
