"use client";

import { Heart, Menu, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { brand } from "@/config/brand";
import { ru } from "@/content/ru";
import { cartCount, useCart } from "@/store/cart";
import { useFavorites } from "@/store/favorites";
import { ThemeToggle } from "./ThemeToggle";

const links = [
  { href: "/", label: ru.nav.homePage },
  { href: "/catalog", label: ru.nav.catalog },
  { href: "/fit", label: ru.nav.fit },
  { href: "/about", label: ru.nav.about },
];

const iconBtn =
  "relative inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-[15px] font-medium transition-colors hover:text-accent";
const badge =
  "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-bold";

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const count = useCart((s) => cartCount(s.items));
  const setCartOpen = useCart((s) => s.setOpen);
  const favorites = useFavorites((s) => s.slugs.length);

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (menuOpen) menu.current?.showModal();
    else menu.current?.close();
  }, [menuOpen]);

  return (
    <>
      <div className="topbar on-accent bg-accent text-paper">
        <div className="wrap flex h-9 items-center justify-between text-[13px]">
          <p>
            <span className="classic-only">{ru.nav.topA}</span>
            <span className="ny-only">{ru.nav.topFestive}</span>
          </p>
          <p className="hidden sm:block">{ru.nav.topB}</p>
          <a
            href={brand.instagram}
            target="_blank"
            rel="noreferrer"
            className="hover:underline"
          >
            @{brand.handle}
          </a>
        </div>
      </div>
      <header className="sticky top-0 z-40 bg-paper/95 shadow-[0_10px_30px_-22px_var(--accent)] backdrop-blur-md">
        <div className="wrap grid h-(--header-h) grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <nav
            aria-label={ru.nav.main}
            className="hidden items-center gap-1 lg:-ml-4 lg:flex"
          >
            {links.map((l) => {
              const active =
                l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-full px-4 py-2.5 text-[15px] font-medium transition-colors ${active ? "bg-accent text-paper" : "hover:bg-sky hover:text-accent-dk"}`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
          <Link
            href="/"
            aria-label={ru.nav.home}
            className="block justify-self-start py-2 lg:justify-self-center"
          >
            <Logo draw className="h-11 w-auto md:h-12" />
          </Link>
          <div className="-mr-2 flex items-center justify-self-end md:gap-1 lg:mr-0">
            <ThemeToggle className={iconBtn} />
            <Link
              href="/favorites"
              className={iconBtn}
              aria-label={`${ru.nav.favorites}: ${favorites}`}
            >
              <Heart size={20} strokeWidth={1.7} />
              <span className="hidden xl:inline">{ru.nav.favorites}</span>
              {favorites > 0 && (
                <span className={`${badge} bg-sky text-accent-dk`}>
                  {favorites}
                </span>
              )}
            </Link>
            <button
              type="button"
              className={`${iconBtn} md:border-[1.5px] md:border-accent md:px-4 md:text-accent md:hover:bg-accent md:hover:text-paper`}
              onClick={() => setCartOpen(true)}
              aria-label={`${ru.nav.cart}: ${count}`}
            >
              <ShoppingBag size={20} strokeWidth={1.7} />
              <span className="hidden md:inline">{ru.nav.cart}</span>
              {count > 0 && (
                <span className={`${badge} bg-accent text-paper`}>{count}</span>
              )}
            </button>
            <button
              type="button"
              className={`${iconBtn} lg:hidden`}
              onClick={() => setMenuOpen(true)}
              aria-label={ru.nav.menu}
            >
              <Menu size={23} strokeWidth={1.7} />
            </button>
          </div>
        </div>
        {/* Строчка, как на коже. */}
        <div
          aria-hidden
          className="border-b-2 border-dashed border-accent/35"
        />
        <dialog
          ref={menu}
          onClose={() => setMenuOpen(false)}
          aria-label={ru.nav.menu}
          className="on-accent m-0 h-dvh w-full bg-accent text-paper"
        >
          <div className="flex h-full flex-col px-5 pb-10">
            <div className="flex h-(--header-h) items-center justify-between">
              <Logo color="var(--paper)" className="h-9 w-auto" />
              <button
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center"
                onClick={() => setMenuOpen(false)}
                aria-label={ru.nav.close}
              >
                <X size={26} strokeWidth={1.5} />
              </button>
            </div>
            <nav className="mt-auto flex flex-col gap-3">
              {[...links, { href: "/favorites", label: ru.nav.favorites }].map(
                (l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setMenuOpen(false)}
                    className="font-serif text-[2.6rem] leading-tight tracking-tight"
                  >
                    {l.label}
                  </Link>
                ),
              )}
            </nav>
          </div>
        </dialog>
      </header>
    </>
  );
}
