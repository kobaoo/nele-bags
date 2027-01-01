import { ImageResponse } from "next/og";
import {
  HANDLE_TRANSFORM,
  handlePathD,
  MONOGRAM_LETTER_TRANSFORM,
  MONOGRAM_STROKE,
  monogramBody,
  monogramHandle,
  monogramLetter,
  WORDMARK_VIEWBOX,
  wordmarkLetters,
} from "@/components/brand/logoPaths";
import { brand } from "@/config/brand";

export const alt = `${brand.name}, ${brand.city}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const { accent, paper } = brand.colors;
const uri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
const mono = uri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400"><path d="${monogramHandle}" fill="none" stroke="${accent}" stroke-width="${MONOGRAM_STROKE}" stroke-linecap="round"/><path d="${monogramBody}" fill="${accent}"/><path d="${monogramLetter}" fill="${paper}" transform="${MONOGRAM_LETTER_TRANSFORM}"/></svg>`,
);
const word = uri(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${WORDMARK_VIEWBOX}" width="500" height="247"><g fill="${accent}">${wordmarkLetters.map((d) => `<path d="${d}"/>`).join("")}</g><path d="${handlePathD}" transform="${HANDLE_TRANSFORM}" fill="none" stroke="${accent}" stroke-width="10.5" stroke-linecap="round"/></svg>`,
);

export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 70,
        background: paper,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse понимает только img */}
      <img src={mono} width={400} height={400} alt="" />
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse понимает только img */}
      <img src={word} width={500} height={247} alt="" />
    </div>,
    size,
  );
}
