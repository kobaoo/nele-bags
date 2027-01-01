import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { brand } from "@/config/brand";
import { ru } from "@/content/ru";

export function Footer() {
  const social = [
    { href: brand.instagram, label: "Instagram" },
    { href: brand.threads, label: "Threads" },
    { href: `https://wa.me/${brand.whatsapp}`, label: "WhatsApp" },
  ];
  return (
    <footer className="on-accent relative overflow-hidden bg-accent text-paper">
      <div className="snowcap ny-only" aria-hidden />
      <div className="wrap grid gap-10 pb-12 pt-16 sm:grid-cols-3 md:pt-24">
        <nav
          aria-label={ru.nav.menu}
          className="flex flex-col items-start gap-1"
        >
          <Link className="py-1.5 hover:underline" href="/">
            {ru.nav.homePage}
          </Link>
          <Link className="py-1.5 hover:underline" href="/catalog">
            {ru.nav.catalog}
          </Link>
          <Link className="py-1.5 hover:underline" href="/fit">
            {ru.nav.fit}
          </Link>
          <Link className="py-1.5 hover:underline" href="/about">
            {ru.nav.about}
          </Link>
        </nav>
        <ul className="flex flex-col items-start gap-1">
          {social.map((s) => (
            <li key={s.label}>
              <a
                className="block py-1.5 hover:underline"
                href={s.href}
                target="_blank"
                rel="noreferrer"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="sm:text-right">
          <p className="py-1.5">{brand.address}</p>
          <p className="py-1.5">
            © {brand.established} {brand.name}
          </p>
        </div>
      </div>
      <div className="wrap">
        <Logo
          color="var(--paper)"
          title={brand.name}
          className="-mb-[3%] block w-full"
        />
      </div>
    </footer>
  );
}
