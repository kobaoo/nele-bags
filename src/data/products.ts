import type { Bag } from "./types";

export type * from "./types";

/**
 * Каталог. Фото лежат в public/data/bags/<slug>/, исходники — в nele-bag-photos/.
 * Новая сумка: положить файлы и добавить запись (cutout и cutoutBody даёт /studio).
 *
 * TODO владельцу: сверить цены, размеры, состав и названия. Размеры оценены
 * по пропорциям на фото, цены остались от демо-каталога.
 */
const dir = (slug: string, file: string) => `/data/bags/${slug}/${file}`;
const photos = (slug: string, count: number) =>
  Array.from({ length: count }, (_, i) => dir(slug, `0${i + 1}.jpg`));
const askMaterial = "Точный состав подскажем в WhatsApp.";

export const products: Bag[] = [
  {
    slug: "dana",
    number: 1,
    name: "Дана",
    type: "tote",
    price: 64900,
    colors: [
      { name: "Чёрный", hex: "#1B1A1E", image: dir("dana", "main.png") },
    ],
    dims: { width: 32, height: 23, depth: 13, handleDrop: 16.5, strapDrop: 50 },
    wear: ["hand", "crossbody"],
    cutout: dir("dana", "main.png"),
    cutoutBody: { left: 0.096, right: 0.902, top: 0.387, bottom: 0.927 },
    images: photos("dana", 2),
    material: `Гладкая фактура, поворотный замок и подвеска-бирка на ремешке. ${askMaterial}`,
    description:
      "Строгая сумка с клапаном и одной тонкой ручкой. Держит форму, а на длинном ремне освобождает руки.",
    tags: ["bestseller"],
    occasion: ["work", "everyday"],
  },
  {
    slug: "mira",
    number: 2,
    name: "Мира",
    type: "baguette",
    price: 42900,
    colors: [{ name: "Олива", hex: "#6B6B33", image: dir("mira", "main.png") }],
    dims: { width: 27.5, height: 14, depth: 7, strapDrop: 30 },
    wear: ["shoulder"],
    cutout: dir("mira", "main.png"),
    cutoutBody: { left: 0, right: 1, top: 0, bottom: 1 },
    images: photos("mira", 2),
    material: `Плетёная фактура, крупная серебристая пряжка. ${askMaterial}`,
    description:
      "Оливковый багет с большой пряжкой. Носится на плече, под рукой, и собирает на себе весь образ.",
    tags: ["new", "bestseller"],
    occasion: ["everyday", "evening"],
  },
  {
    slug: "nur",
    number: 3,
    name: "Нур",
    type: "case",
    price: 38900,
    colors: [{ name: "Чёрный", hex: "#1B1A1E", image: dir("nur", "main.png") }],
    dims: { width: 24, height: 18, depth: 15, handleDrop: 3.7 },
    wear: ["hand"],
    cutout: dir("nur", "main.png"),
    cutoutBody: { left: 0, right: 1, top: 0.17, bottom: 1 },
    images: photos("nur", 2),
    material: `Тиснение под крокодила, две золотистые молнии. ${askMaterial}`,
    description:
      "Кейс для косметики в два этажа: сверху то, что нужно каждый день, снизу всё остальное. Ручка сверху, стенки держат форму.",
    tags: ["new"],
    occasion: ["travel"],
  },
  {
    slug: "saya",
    number: 4,
    name: "Сая",
    type: "tote",
    price: 49900,
    colors: [{ name: "Молоко", hex: "#DAD9D2" }],
    dims: { width: 36, height: 28, depth: 14, handleDrop: 20 },
    wear: ["hand"],
    // TODO: снять сумку анфас целиком и вырезать в /studio. На этом кадре низ обрезан.
    cutout: dir("saya", "01.jpg"),
    images: photos("saya", 2),
    material: `Светлое полотно, тёмно-коричневый клапан, металлический замок. ${askMaterial}`,
    description:
      "Светлый корпус и шоколадный клапан. Вместительная и мягкая, но с замком, который держит линию.",
    tags: [],
    occasion: ["everyday", "work"],
  },
  {
    slug: "aila",
    number: 5,
    name: "Айла",
    type: "baguette",
    price: 54900,
    colors: [
      { name: "Шоколад", hex: "#3B2420", image: dir("aila", "main.png") },
    ],
    dims: {
      width: 34,
      height: 23,
      depth: 14,
      handleDrop: 31.5,
      strapDrop: 31.5,
    },
    wear: ["shoulder", "hand"],
    cutout: dir("aila", "main.png"),
    cutoutBody: { left: 0.005, right: 1, top: 0.553, bottom: 0.955 },
    images: photos("aila", 3),
    material: `Плетёная фактура, ремни на пряжках, съёмный кошелёк-брелок. ${askMaterial}`,
    description:
      "Плетёная сумка на двух длинных ручках. К ней пристёгнут маленький кошелёк: для наушников, ключей или помады.",
    tags: ["new"],
    occasion: ["everyday", "evening"],
  },
  {
    slug: "alma",
    number: 6,
    name: "Алма",
    type: "bowling",
    price: 58900,
    colors: [
      { name: "Чёрный", hex: "#1B1A1E", image: dir("alma", "main.png") },
      {
        name: "Шоколад",
        hex: "#3B2420",
        image: dir("alma", "main-chocolate.png"),
      },
    ],
    dims: { width: 36, height: 20.5, depth: 15, handleDrop: 21, strapDrop: 21 },
    wear: ["shoulder", "hand"],
    cutout: dir("alma", "main.png"),
    cutoutBody: { left: 0.025, right: 0.98, top: 0.5, bottom: 0.992 },
    images: photos("alma", 4),
    material: `Тиснение под крокодила, мягкий глянец, две высокие ручки. ${askMaterial}`,
    description:
      "Мягкий боулинг с блеском. Высокие ручки легко надеваются на плечо даже поверх пальто.",
    tags: ["bestseller"],
    occasion: ["evening", "work"],
  },
  {
    slug: "leya",
    number: 7,
    name: "Лея",
    type: "shopper",
    price: 62900,
    colors: [
      { name: "Карамель", hex: "#7B4329", image: dir("leya", "main.png") },
    ],
    dims: {
      width: 44,
      height: 26,
      depth: 18,
      handleDrop: 20.5,
      strapDrop: 20.5,
    },
    wear: ["shoulder", "hand"],
    cutout: dir("leya", "main.png"),
    cutoutBody: { left: 0.004, right: 0.9, top: 0.42, bottom: 0.95 },
    images: photos("leya", 2),
    material: `Матовая фактура под замшу, пряжки и длинные ремни. ${askMaterial}`,
    description:
      "Большая карамельная сумка с ремнями и пряжками. Чем свободнее она лежит, тем лучше выглядит.",
    tags: [],
    occasion: ["everyday", "travel"],
  },
  {
    slug: "arna",
    number: 8,
    name: "Арна",
    type: "travel",
    price: 45900,
    colors: [{ name: "Сизый", hex: "#7C83A6", image: dir("arna", "main.png") }],
    dims: { width: 45, height: 23, depth: 22, handleDrop: 16, strapDrop: 45 },
    wear: ["hand", "crossbody"],
    cutout: dir("arna", "main.png"),
    cutoutBody: { left: 0.098, right: 0.9, top: 0.376, bottom: 0.914 },
    images: photos("arna", 2),
    material: `Плотный текстиль, карман спереди, съёмный ремень. ${askMaterial}`,
    description:
      "На тренировку или на выходные в Алматы. Две ручки под ладонь и широкий ремень через плечо.",
    tags: [],
    occasion: ["travel"],
  },
];

export function getBag(slug: string | null | undefined): Bag | undefined {
  return products.find((b) => b.slug === slug);
}
