import type { StageBag } from "@/lib/stage";

/** «Мои сумки»: вырезанные фото в IndexedDB этого браузера. */
export type SavedBag = Omit<StageBag, "image"> & { blob: Blob };

const DB = "nele-my-bags";
const STORE = "bags";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () =>
      req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB"));
  });
}

async function withStore<T>(
  mode: IDBTransactionMode,
  fn: (s: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onabort = tx.onerror = () =>
        reject(tx.error ?? new Error("IndexedDB"));
    });
  } finally {
    db.close();
  }
}

export const listMyBags = (): Promise<SavedBag[]> =>
  withStore("readonly", (s) => s.getAll() as IDBRequest<SavedBag[]>);
export const saveMyBag = (bag: SavedBag): Promise<IDBValidKey> =>
  withStore("readwrite", (s) => s.put(bag));
export const deleteMyBag = (id: string): Promise<undefined> =>
  withStore("readwrite", (s) => s.delete(id));
