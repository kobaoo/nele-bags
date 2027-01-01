import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { RefObjectId } from "@/data/refObjects";
import { POSE_DEFAULT, POSE_IDS, type PoseId } from "@/lib/personShape";
import { PERSON_DEFAULT, type Point } from "@/lib/scale";
import type { CmPos, StageBag, WearMode } from "@/lib/stage";

export const MAX_COMPARE = 3;

export interface StageItem extends CmPos {
  id: RefObjectId;
}

export interface PersonPhoto {
  url: string;
  width: number;
  height: number;
  /** Доли фото 0..1 */
  head: Point;
  feet: Point;
  calibrated: boolean;
}

interface FitState {
  // Настройки, переживают перезагрузку
  height: number;
  pose: PoseId;
  grid: boolean;
  showDims: boolean;
  hintSeen: boolean;
  // Только в памяти вкладки
  bag: StageBag | null;
  mode: WearMode;
  /** Своё положение сумки в режиме «Свободно». */
  freePos: CmPos | null;
  items: StageItem[];
  fitsMode: boolean;
  compare: StageBag[];
  compareOn: boolean;
  photo: PersonPhoto | null;
  face: string | null;
  set: (patch: Partial<FitState>) => void;
  setBag: (bag: StageBag, mode?: WearMode) => void;
  moveItem: (id: RefObjectId, pos: CmPos) => void;
  removeItem: (id: RefObjectId) => void;
  addCompare: (bag: StageBag) => void;
  removeCompare: (id: string) => void;
}

export const useFit = create<FitState>()(
  persist(
    (set) => ({
      height: PERSON_DEFAULT,
      pose: POSE_DEFAULT,
      grid: true,
      showDims: true,
      hintSeen: true, // до чтения localStorage подсказку не мигаем
      bag: null,
      mode: "hand",
      freePos: null,
      items: [],
      fitsMode: false,
      compare: [],
      compareOn: false,
      photo: null,
      face: null,
      set: (patch) => set(patch),
      setBag: (bag, wanted) =>
        set((s) => {
          const mode = wanted ?? s.mode;
          const ok =
            mode === "free" ? s.freePos !== null : bag.wear.includes(mode);
          return {
            bag,
            mode: ok ? mode : (bag.wear[0] ?? "hand"),
            compareOn: false,
          };
        }),
      moveItem: (id, pos) =>
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { id, ...pos } : i)),
        })),
      removeItem: (id) =>
        set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      addCompare: (bag) =>
        set((s) =>
          s.compare.length >= MAX_COMPARE ||
          s.compare.some((b) => b.id === bag.id)
            ? s
            : { compare: [...s.compare, bag] },
        ),
      removeCompare: (id) =>
        set((s) => {
          const compare = s.compare.filter((b) => b.id !== id);
          return { compare, compareOn: s.compareOn && compare.length > 0 };
        }),
    }),
    {
      name: "nele-fit",
      skipHydration: true,
      partialize: (s) => ({
        height: s.height,
        pose: s.pose,
        grid: s.grid,
        showDims: s.showDims,
        hintSeen: s.hintSeen,
      }),
      merge: (saved, current) => {
        const old = saved as Partial<FitState> | undefined;
        return {
          ...current,
          hintSeen: false,
          ...old,
          // Позу могли переименовать с прошлого визита.
          pose: POSE_IDS.find((p) => p === old?.pose) ?? POSE_DEFAULT,
        };
      },
    },
  ),
);
