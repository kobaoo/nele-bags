import { Fragment } from "react";

/** festive виден только в новогодней теме. */
export function Marquee({
  items,
  festive,
}: {
  items: readonly string[];
  festive?: string;
}) {
  const item = "whitespace-nowrap font-serif text-[1.65rem] leading-none";
  const run = [...items, ...items, ...items];
  return (
    <div className="marquee overflow-hidden border-y border-line bg-paper-2 py-4">
      <p className="sr-only">{items.join(", ")}</p>
      <div aria-hidden className="marquee-track flex w-max">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0">
            {run.map((t, i) => (
              <Fragment key={`${t}-${i}`}>
                {festive && i % items.length === 0 && (
                  <span className={`${item} ny-only text-accent`}>
                    {festive}
                    <span className="mx-6">·</span>
                  </span>
                )}
                <span className={item}>
                  {t}
                  <span className="mx-6 text-accent">·</span>
                </span>
              </Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
