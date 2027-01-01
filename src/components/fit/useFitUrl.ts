"use client";

import { useEffect, useState } from "react";
import { ru } from "@/content/ru";
import { getBag } from "@/data/products";
import { decodeFitUrl, encodeFitUrl } from "@/lib/fitUrl";
import { POSE_DEFAULT } from "@/lib/personShape";
import { catalogBag, customBag } from "@/lib/stage";
import { useFit } from "@/store/fit";
import { addItem } from "./ItemsPanel";

/** Читает состояние из ссылки при входе и держит адресную строку в актуальном виде. */
export function useFitUrl() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void useFit.persist.rehydrate();
    const url = decodeFitUrl(window.location.search);
    const s = useFit.getState();
    if (url.height) s.set({ height: url.height });
    // Рост есть только в ссылке «Поделиться»: там отсутствие позы значит «Стоя».
    // При переходе из каталога остаётся поза, которую запомнил браузер.
    if (url.pose || url.height) s.set({ pose: url.pose ?? POSE_DEFAULT });
    const picked = getBag(url.bag);
    if (picked) s.setBag(catalogBag(picked), url.wear ?? picked.wear[0]);
    else if (url.custom) {
      const { type, ...dims } = url.custom;
      s.setBag(customBag(type, dims, ru.fit.customLabel), url.wear);
    }
    url.items?.forEach((id) =>
      addItem(id, window.innerWidth < 1024 ? 80 : 104),
    );
    url.compare?.forEach((slug) => {
      const b = getBag(slug);
      if (b) s.addCompare(catalogBag(b));
    });
    if (url.compare?.length && !picked && !url.custom)
      s.set({ compareOn: useFit.getState().compare.length > 0 });
    setReady(true);
  }, []);

  const { bag, height, pose, mode, items, compare } = useFit();
  useEffect(() => {
    if (!ready) return;
    const query = encodeFitUrl({
      bag: bag?.kind === "catalog" ? bag.id : undefined,
      custom:
        bag?.kind === "custom"
          ? {
              type: bag.type,
              width: bag.dims.width,
              height: bag.dims.height,
              depth: bag.dims.depth,
              strapDrop: bag.dims.strapDrop,
            }
          : undefined,
      height,
      pose,
      wear: bag && mode !== "free" ? mode : undefined,
      items: items.map((i) => i.id),
      compare: compare.filter((b) => b.kind === "catalog").map((b) => b.id),
    });
    const timer = setTimeout(
      () => window.history.replaceState(null, "", `/fit?${query}`),
      250,
    );
    return () => clearTimeout(timer);
  }, [ready, bag, height, pose, mode, items, compare]);

  return ready;
}
