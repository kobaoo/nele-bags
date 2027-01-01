import Link from "next/link";
import { ru } from "@/content/ru";

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[70dvh] flex-col justify-center py-20">
      <h1 className="display">{ru.notFound.title}</h1>
      <p className="mt-5 text-ink-soft">{ru.notFound.text}</p>
      <Link href="/catalog" className="btn btn-primary mt-8 self-start">
        {ru.notFound.cta}
      </Link>
    </div>
  );
}
