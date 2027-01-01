"use client";

import { useEffect, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { FileButton } from "@/components/ui/FileButton";
import { Modal } from "@/components/ui/Modal";
import { RangeSlider } from "@/components/ui/RangeSlider";
import { ru } from "@/content/ru";
import { canvasBlob, ctx2d, loadBitmap, newCanvas } from "@/lib/image";
import { useFit } from "@/store/fit";

/** «Моё лицо»: фото обрезается в круг и встаёт на место головы. */
export function FaceUploader() {
  const face = useFit((s) => s.face);
  const set = useFit((s) => s.set);
  const [src, setSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [error, setError] = useState(false);

  useEffect(
    () => () => {
      if (src) URL.revokeObjectURL(src);
    },
    [src],
  );

  const pick = async (file: File) => {
    setError(false);
    try {
      const bmp = await loadBitmap(file, 1600);
      const c = newCanvas(bmp.width, bmp.height);
      ctx2d(c).drawImage(bmp, 0, 0);
      bmp.close();
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setSrc(URL.createObjectURL(await canvasBlob(c, "image/jpeg")));
    } catch {
      setError(true);
    }
  };

  const apply = async () => {
    if (!src || !area) return;
    const img = new Image();
    img.src = src;
    await img.decode();
    const c = newCanvas(360, 360);
    ctx2d(c).drawImage(
      img,
      area.x,
      area.y,
      area.width,
      area.height,
      0,
      0,
      360,
      360,
    );
    if (face) URL.revokeObjectURL(face);
    set({ face: URL.createObjectURL(await canvasBlob(c)) });
    setSrc(null);
  };

  const remove = () => {
    if (face) URL.revokeObjectURL(face);
    set({ face: null });
  };

  return (
    <div>
      <h3 className="text-2xl font-semibold">{ru.fit.face}</h3>
      <p className="mt-1 text-sm text-ink-soft">{ru.fit.faceText}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <FileButton onFile={(f) => void pick(f)}>{ru.fit.faceCta}</FileButton>
        {face && (
          <button type="button" className="link px-2 text-sm" onClick={remove}>
            {ru.fit.faceRemove}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-[#a3260f]">
          {ru.fit.badImage}
        </p>
      )}
      {src && (
        <Modal title={ru.fit.faceCrop} onClose={() => setSrc(null)}>
          <div className="relative h-72 bg-ink">
            <Cropper
              image={src}
              crop={crop}
              zoom={zoom}
              aspect={1}
              cropShape="round"
              showGrid={false}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={(_, px) => setArea(px)}
            />
          </div>
          <RangeSlider
            className="mt-4"
            label={ru.fit.zoom}
            min={1}
            max={4}
            step={0.05}
            value={zoom}
            display={`${Math.round(zoom * 100)}%`}
            onChange={setZoom}
          />
          <button
            type="button"
            className="btn btn-primary mt-3 w-full"
            onClick={() => void apply()}
          >
            {ru.fit.faceApply}
          </button>
        </Modal>
      )}
    </div>
  );
}
