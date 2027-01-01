import { ru } from "@/content/ru";
import { reviews } from "@/data/reviews";

/** Рендерится, только когда в data/reviews.ts появятся настоящие отзывы. */
export function Reviews() {
  if (reviews.length === 0) return null;
  return (
    <section aria-labelledby="reviews-title" className="wrap pb-28">
      <h2 id="reviews-title" className="display mb-12">
        {ru.home.reviews}
      </h2>
      <div className="grid gap-10 md:grid-cols-2">
        {reviews.map((r) => (
          <figure key={`${r.name}-${r.text.slice(0, 16)}`}>
            <blockquote className="font-serif text-3xl leading-tight">
              {r.text}
            </blockquote>
            <figcaption className="mt-3 text-ink-soft">{r.name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
