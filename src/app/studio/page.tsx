import type { Metadata } from "next";
import { StudioEditor } from "@/components/cutout/StudioEditor";
import { ru } from "@/content/ru";

export const metadata: Metadata = {
  title: ru.meta.studio,
  robots: { index: false, follow: false },
};

export default function StudioPage() {
  return (
    <div className="wrap pb-16 pt-10">
      <h1 className="text-5xl">{ru.studio.title}</h1>
      <p className="mb-8 mt-3 text-ink-soft">{ru.studio.lead}</p>
      <StudioEditor />
    </div>
  );
}
