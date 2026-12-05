import { a as set, i as keys, n as delMany, r as get, t as del } from "../_libs/idb-keyval.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/photos-WUG2Ghtt.js
async function savePhoto(key, blob) {
	await set(`photo:${key}`, blob);
}
async function loadPhotoUrl(key) {
	const blob = await get(`photo:${key}`);
	return blob ? URL.createObjectURL(blob) : null;
}
async function deletePhoto(key) {
	await del(`photo:${key}`);
}
async function clearPhotos() {
	const all = await keys();
	await delMany(all.filter((k) => typeof k === "string" && k.startsWith("photo:")));
}
//#endregion
export { savePhoto as i, deletePhoto as n, loadPhotoUrl as r, clearPhotos as t };
