"use client";

import { useState } from "react";
import { FileButton } from "@/components/ui/FileButton";
import { RangeSlider } from "@/components/ui/RangeSlider";
import { ru } from "@/content/ru";
import { canvasBlob, ctx2d, loadBitmap, newCanvas } from "@/lib/image";
import { PERSON_VIEW, POSE_IDS } from "@/lib/personShape";
import { PERSON_MAX, PERSON_MIN } from "@/lib/scale";
import { useFit } from "@/store/fit";
import { FaceUploader } from "./FaceUploader";
import { PersonSilhouette } from "./PersonSilhouette";
import { PhotoCalibrator } from "./PhotoCalibrator";

const t = ru.fit;

function PosePicker() {
  const { pose, set } = useFit();
  return (
    <div role="group" aria-label={t.pose}>
      <p className="mb-2 text-sm">{t.pose}</p>
      <div className="grid grid-cols-5 gap-1.5">
        {POSE_IDS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={pose === id}
            onClick={() => set({ pose: id })}
            className={`flex flex-col items-center gap-1.5 border-2 px-1 pb-2 pt-2 text-center text-xs leading-tight transition-colors ${
              pose === id
                ? "border-accent bg-sky"
                : "border-transparent bg-paper-2 hover:border-accent"
            }`}
          >
            <svg
              viewBox={`-10 -10 ${PERSON_VIEW.width + 20} ${PERSON_VIEW.height + 20}`}
              className="h-24 w-full lg:h-28"
              aria-hidden
            >
              <PersonSilhouette
                x={PERSON_VIEW.axis}
                floorY={PERSON_VIEW.height}
                height={PERSON_VIEW.height}
                pose={id}
              />
            </svg>
            {t.poses[id]}
          </button>
        ))}
      </div>
    </div>
  );
}

export function PersonPanel() {
  const { height, photo, set } = useFit();
  const [calibrating, setCalibrating] = useState(false);
  const [error, setError] = useState(false);

  const drop = () => {
    if (photo) URL.revokeObjectURL(photo.url);
    set({ photo: null });
  };
  const pick = async (file: File) => {
    setError(false);
    try {
      const bmp = await loadBitmap(file, 2000);
      const c = newCanvas(bmp.width, bmp.height);
      ctx2d(c).drawImage(bmp, 0, 0);
      bmp.close();
      const url = URL.createObjectURL(await canvasBlob(c, "image/jpeg"));
      if (photo) URL.revokeObjectURL(photo.url);
      set({
        photo: {
          url,
          width: c.width,
          height: c.height,
          head: { x: 0.5, y: 0.08 },
          feet: { x: 0.5, y: 0.94 },
          calibrated: false,
        },
      });
      setCalibrating(true);
    } catch {
      setError(true);
    }
  };
  const close = () => {
    setCalibrating(false);
    // Закрыли, не отметив точки: фото без масштаба бесполезно.
    if (!useFit.getState().photo?.calibrated) drop();
  };

  return (
    <div className="flex flex-col gap-7">
      {!photo?.calibrated && <PosePicker />}
      <RangeSlider
        label={t.height}
        min={PERSON_MIN}
        max={PERSON_MAX}
        value={height}
        display={`${height} ${ru.common.cm}`}
        onChange={(v) => set({ height: v })}
      />
      <div>
        <h3 className="text-2xl font-semibold">{t.myPhoto}</h3>
        <p className="mt-1 text-sm text-ink-soft">{t.myPhotoText}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <FileButton onFile={(f) => void pick(f)}>{t.myPhotoCta}</FileButton>
          {photo?.calibrated && (
            <>
              <button
                type="button"
                className="link px-2 text-sm"
                onClick={() => setCalibrating(true)}
              >
                {t.calibrate}
              </button>
              <button
                type="button"
                className="link px-2 text-sm"
                onClick={drop}
              >
                {t.myPhotoRemove}
              </button>
            </>
          )}
        </div>
        {error && (
          <p role="alert" className="mt-2 text-sm text-[#a3260f]">
            {t.badImage}
          </p>
        )}
        <p className="mt-2 text-sm text-ink-soft">{t.privacy}</p>
      </div>
      {!photo && <FaceUploader />}
      {calibrating && photo && (
        <PhotoCalibrator photo={photo} onClose={close} />
      )}
    </div>
  );
}
