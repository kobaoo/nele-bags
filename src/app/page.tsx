import { FitTeaser } from "@/components/home/FitTeaser";
import { Hero } from "@/components/home/Hero";
import { Occasions } from "@/components/home/Occasions";
import { Reviews } from "@/components/home/Reviews";
import { Ribbon } from "@/components/home/Ribbon";
import { Marquee } from "@/components/layout/Marquee";
import { ru } from "@/content/ru";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Marquee items={ru.home.marquee} festive={ru.home.marqueeFestive} />
      <Ribbon />
      <FitTeaser />
      <Occasions />
      <Reviews />
    </>
  );
}
