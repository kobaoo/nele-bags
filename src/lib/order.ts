import { brand } from "@/config/brand";
import { ru } from "@/content/ru";
import { formatPrice } from "@/lib/format";
import { type CartItem, cartLines, cartTotal } from "@/store/cart";

export interface OrderForm {
  name: string;
  phone: string;
  city: string;
  delivery: "pickup" | "courier" | "shipping";
  comment: string;
}

export function orderText(items: CartItem[], form: OrderForm): string {
  const m = ru.checkout.message;
  const lines = cartLines(items).map(
    (l, i) =>
      `${i + 1}. ${l.bag.name} (${l.color}), ${l.qty} ${m.pcs}, ${formatPrice(l.sum)}`,
  );
  const city = form.delivery === "shipping" ? form.city.trim() : brand.city;
  return [
    m.hello,
    ...lines,
    `${m.total}: ${formatPrice(cartTotal(items))}`,
    "",
    `${m.name}: ${form.name.trim()}`,
    `${m.phone}: ${form.phone}`,
    `${m.delivery}: ${ru.checkout[form.delivery]}`,
    `${m.city}: ${city}`,
    ...(form.comment.trim() ? [`${m.comment}: ${form.comment.trim()}`] : []),
  ].join("\n");
}

export const whatsappUrl = (text: string): string =>
  `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(text)}`;
