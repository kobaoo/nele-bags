"use client";

import Link from "next/link";
import { ru } from "@/content/ru";
import { products } from "@/data/products";
import { useFavorites } from "@/store/favorites";
import { MasonryGrid } from "./MasonryGrid";

export function FavoritesView() {
  const slugs = useFavorites((s) => s.slugs);
  const bags = products.filter((p) => slugs.includes(p.slug));
  if (bags.length === 0) {
    return (
      <div className="mt-12">
        <p className="font-serif text-3xl">{ru.favorites.empty}</p>
        <p className="mt-2 text-ink-soft">{ru.favorites.emptyText}</p>
        <Link href="/catalog" className="btn btn-ghost mt-6">
          {ru.home.heroCta}
        </Link>
      </div>
    );
  }
  return <MasonryGrid bags={bags} />;
}
