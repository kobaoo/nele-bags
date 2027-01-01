"use client";

import { Download, Link2 } from "lucide-react";
import { type RefObject, useState } from "react";
import { ru } from "@/content/ru";
import { useFit } from "@/store/fit";

const t = ru.fit;

/** PNG сцены с логотипом и ссылка с состоянием. */
export function ExportButton({
  stageRef,
}: {
  stageRef: RefObject<HTMLDivElement | null>;
}) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const personal = useFit(
    (s) => Boolean(s.photo) || Boolean(s.face) || s.bag?.kind === "photo",
  );

  const save = async () => {
    if (!stageRef.current) return;
    setBusy(true);
    setNote("");
    try {
      const { toPng } = await import("html-to-image");
      const url = await toPng(stageRef.current, {
        pixelRatio: 2,
        backgroundColor: getComputedStyle(
          document.documentElement,
        ).getPropertyValue("--paper"),
      });
      const a = document.createElement("a");
      a.href = url;
      a.download = "nele-fit.png";
      a.click();
    } catch (e) {
      console.warn("export:", e);
      setNote(t.saveError);
    } finally {
      setBusy(false);
    }
  };
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNote(personal ? `${t.shared}. ${t.sharePhotoNote}` : t.shared);
    } catch {
      setNote(t.shareError);
    }
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={busy}
          onClick={() => void save()}
        >
          <Download size={17} className="shrink-0" /> {busy ? t.saving : t.save}
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => void share()}
        >
          <Link2 size={17} className="shrink-0" /> {t.share}
        </button>
      </div>
      <p aria-live="polite" className="min-h-5 pt-1 text-sm text-ink-soft">
        {note}
      </p>
    </div>
  );
}
