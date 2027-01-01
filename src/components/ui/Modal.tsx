"use client";

import { X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { ru } from "@/content/ru";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  full?: boolean;
}

/** Нативный dialog: фокус заперт внутри, Esc закрывает. */
export function Modal({ title, onClose, children, full = false }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        // cancel всплывает и от input[type=file] — его игнорируем.
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
      className={
        full
          ? "m-0 h-dvh w-full bg-paper"
          : "m-auto w-[min(520px,calc(100%-2rem))] bg-paper"
      }
    >
      <div className={full ? "flex h-full flex-col" : ""}>
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="text-2xl font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={ru.nav.close}
            className="-mr-2 inline-flex h-11 w-11 items-center justify-center hover:text-accent"
          >
            <X size={22} strokeWidth={1.6} />
          </button>
        </div>
        <div className={full ? "min-h-0 flex-1 overflow-y-auto" : "p-5"}>
          {children}
        </div>
      </div>
    </dialog>
  );
}
