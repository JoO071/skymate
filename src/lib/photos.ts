// Photo blobs live in IndexedDB (never localStorage); only the key is stored in app state.
import { get, set, del, keys, delMany } from "idb-keyval";

export async function savePhoto(key: string, blob: Blob) { await set(`photo:${key}`, blob); }
export async function loadPhotoUrl(key: string): Promise<string | null> {
  const blob = await get<Blob>(`photo:${key}`);
  return blob ? URL.createObjectURL(blob) : null;
}
export async function deletePhoto(key: string) { await del(`photo:${key}`); }
export async function clearPhotos() { const all = await keys(); await delMany(all.filter((k) => typeof k === "string" && k.startsWith("photo:"))); }
