import type { Metadata } from "next";
import { FavoritesView } from "@/components/catalog/FavoritesView";
import { ru } from "@/content/ru";

export const metadata: Metadata = {
  title: ru.meta.favorites,
  robots: { index: false },
};

export default function FavoritesPage() {
  return (
    <div className="wrap min-h-[70dvh] pb-28 pt-12 md:pt-20">
      <h1 className="text-[clamp(2.8rem,7.6vw,7rem)] leading-none">
        {ru.favorites.titleA} <em className="block">{ru.favorites.titleB}</em>
      </h1>
      <FavoritesView />
    </div>
  );
}
