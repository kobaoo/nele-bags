import Image from "next/image";

interface BagPhotoProps {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}

/**
 * Фото сумки на всю площадь родителя (родителю нужен position: relative).
 * SVG отдаём как есть, растр (png/jpg/webp) проходит через оптимизатор Next.
 */
export function BagPhoto({
  src,
  alt,
  sizes,
  className,
  priority,
}: BagPhotoProps) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={src.endsWith(".svg")}
      draggable={false}
      className={className}
    />
  );
}
