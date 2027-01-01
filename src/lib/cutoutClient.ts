import type { CutoutRequest, CutoutResponse } from "@/workers/cutout.worker";

export interface AlphaMask {
  alpha: Uint8ClampedArray;
  width: number;
  height: number;
}

interface Job {
  resolve: (m: AlphaMask) => void;
  reject: (e: Error) => void;
  onProgress?: (v: number) => void;
}

/** Обёртка над воркером: один промис на запрос. */
export class CutoutClient {
  private worker: Worker;
  private jobs = new Map<number, Job>();
  private next = 1;

  constructor() {
    this.worker = new Worker(
      new URL("../workers/cutout.worker.ts", import.meta.url),
      { type: "module" },
    );
    this.worker.onmessage = (e: MessageEvent<CutoutResponse>) => {
      const msg = e.data;
      const job = this.jobs.get(msg.id);
      if (!job) return;
      if (msg.type === "progress") {
        job.onProgress?.(msg.value);
        return;
      }
      this.jobs.delete(msg.id);
      if (msg.type === "done") job.resolve(msg);
      else job.reject(new Error(msg.message));
    };
    this.worker.onerror = (e) => {
      for (const job of this.jobs.values()) job.reject(new Error(e.message));
      this.jobs.clear();
    };
  }

  run(
    request: CutoutRequest,
    onProgress?: (v: number) => void,
  ): Promise<AlphaMask> {
    const id = this.next++;
    return new Promise((resolve, reject) => {
      this.jobs.set(id, { resolve, reject, onProgress });
      const transfer =
        request.op === "plain"
          ? [request.rgba.buffer as ArrayBuffer]
          : request.op === "refine"
            ? [request.alpha.buffer as ArrayBuffer]
            : [];
      this.worker.postMessage({ id, request }, transfer);
    });
  }

  dispose() {
    this.worker.terminate();
    this.jobs.clear();
  }
}
