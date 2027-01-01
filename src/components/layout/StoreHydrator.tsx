"use client";

import { useEffect } from "react";
import { useCart } from "@/store/cart";
import { useFavorites } from "@/store/favorites";
import { useTheme } from "@/store/theme";

/** Читает localStorage после гидрации, чтобы HTML сервера и клиента совпали. */
export function StoreHydrator() {
  useEffect(() => {
    useTheme.getState().sync();
    void useCart.persist.rehydrate();
    void useFavorites.persist.rehydrate();
  }, []);
  return null;
}
