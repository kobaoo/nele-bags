import type { Metadata, Viewport } from "next";
import { Manrope, Playfair_Display } from "next/font/google";
import type { ReactNode } from "react";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { Cursor } from "@/components/layout/Cursor";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { StoreHydrator } from "@/components/layout/StoreHydrator";
import { MotionRoot } from "@/components/layout/MotionRoot";
import { Snow } from "@/components/layout/Snow";
import { brand } from "@/config/brand";
import { ru } from "@/content/ru";
import { DEFAULT_THEME, themeScript } from "@/store/theme";
import "./globals.css";

// Fraunces нужен только знаку nelé, а он уже переведён в контуры (brand/logoPaths.ts).
// Заголовки: одно прямое начертание, близкое к буквам логотипа. Курсив не подключаем.
const playfair = Playfair_Display({
  subsets: ["cyrillic", "latin"],
  variable: "--font-playfair",
});
const manrope = Manrope({
  subsets: ["cyrillic", "latin"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  title: { default: ru.meta.title, template: `%s — ${brand.name}` },
  description: ru.meta.description,
  icons: { icon: "/brand/favicon.svg" },
  openGraph: {
    type: "website",
    locale: "ru_KZ",
    siteName: brand.handle,
    title: ru.meta.title,
    description: ru.meta.description,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: brand.colors.paper,
  viewportFit: "cover",
};

/** Шесть лучей с веточками, центр в нуле, радиус 100. */
const SNOWFLAKE = [0, 60, 120, 180, 240, 300]
  .map((deg) => {
    const at = (r: number, turn = 0) => {
      const a = ((deg + turn) * Math.PI) / 180;
      return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
    };
    return `M0 0L${at(100)}M${at(76, 17)}L${at(54)}L${at(76, -17)}M${at(48, 22)}L${at(28)}L${at(48, -22)}`;
  })
  .join("");
const snowflakes = [
  [210, 230, 1.5],
  [1330, 330, 2.1],
  [760, 800, 1.25],
  [1180, 760, 0.7],
  [420, 610, 0.65],
] as const;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ru"
      data-theme={DEFAULT_THEME}
      className={`${playfair.variable} ${manrope.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <noscript>
          <style>{`.line-mask>span{transform:none!important}.shutter{clip-path:none!important}`}</style>
        </noscript>
        <a
          href="#main"
          className="btn btn-primary fixed left-4 top-3 z-50 -translate-y-24 focus:translate-y-0"
        >
          {ru.nav.skip}
        </a>
        <div className="backdrop" aria-hidden>
          <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
            <path d="M-60 760C220 820 330 420 640 350S1180 400 1700 60" />
            <path d="M980 1040C1120 760 1380 690 1680 560" />
            {/* Вышитые снежинки новогодней темы. */}
            <g className="ny-only">
              {snowflakes.map(([x, y, scale]) => (
                <path
                  key={x}
                  d={SNOWFLAKE}
                  transform={`translate(${x} ${y}) scale(${scale})`}
                />
              ))}
            </g>
          </svg>
        </div>
        <MotionRoot>
          <Header />
          <div className="lights ny-only" aria-hidden />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
          <CartDrawer />
        </MotionRoot>
        <Snow />
        <div className="grain" aria-hidden />
        <Cursor />
        <StoreHydrator />
      </body>
    </html>
  );
}
