"use client";

import {
  type CSSProperties,
  type ElementType,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

function useInView() {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, seen };
}

/** Строки выезжают снизу из-под маски, одна за другой. */
export function RevealLines({
  as: Tag = "h2",
  lines,
  className = "",
  id,
}: {
  as?: ElementType;
  lines: ReactNode[];
  className?: string;
  id?: string;
}) {
  const { ref, seen } = useInView();
  return (
    <Tag ref={ref} id={id} className={`${className} ${seen ? "is-in" : ""}`}>
      {lines.map((line, i) => (
        <span
          key={i}
          className="line-mask"
          style={{ "--i": i } as CSSProperties}
        >
          <span>
            {line}
            {i < lines.length - 1 ? " " : null}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/** Фото открывается «шторкой» сверху вниз. */
export function Shutter({
  children,
  className = "",
  index = 0,
}: {
  children: ReactNode;
  className?: string;
  index?: number;
}) {
  const { ref, seen } = useInView();
  return (
    <div
      ref={(el) => {
        ref.current = el;
      }}
      className={className}
    >
      {/* Клип на вложенном слое: обрезанный элемент наблюдатель бы не увидел. */}
      <div
        className={`shutter relative h-full w-full ${seen ? "is-in" : ""}`}
        style={{ "--i": index } as CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}
