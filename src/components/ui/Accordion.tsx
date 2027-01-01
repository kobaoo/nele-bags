import { Plus } from "lucide-react";

export function Accordion({
  items,
}: {
  items: { title: string; text: string }[];
}) {
  return (
    <div className="border-b border-line">
      {items.map((it) => (
        <details key={it.title} className="group border-t border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-serif text-2xl font-semibold [&::-webkit-details-marker]:hidden">
            {it.title}
            <Plus
              size={20}
              strokeWidth={1.5}
              aria-hidden
              className="text-accent transition-transform duration-300 group-open:rotate-45"
            />
          </summary>
          <p className="max-w-[60ch] pb-6 text-ink-soft">{it.text}</p>
        </details>
      ))}
    </div>
  );
}
