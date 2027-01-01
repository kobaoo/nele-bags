"use client";

import dynamic from "next/dynamic";

export const StudioEditor = dynamic(
  () => import("./CutoutEditor").then((m) => m.CutoutEditor),
  { ssr: false, loading: () => <div className="min-h-[50dvh] bg-paper-2" /> },
);
