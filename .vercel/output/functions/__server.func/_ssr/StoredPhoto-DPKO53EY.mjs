import { i as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { r as loadPhotoUrl } from "./photos-WUG2Ghtt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/StoredPhoto-DPKO53EY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function StoredPhoto({ photoKey, alt, className }) {
	const [url, setUrl] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let active = true;
		let objectUrl = null;
		setUrl(null);
		setFailed(false);
		loadPhotoUrl(photoKey).then((u) => {
			objectUrl = u;
			if (active) {
				setUrl(u);
				setFailed(!u);
			} else if (u) URL.revokeObjectURL(u);
		}).catch(() => {
			if (active) setFailed(true);
		});
		return () => {
			active = false;
			if (objectUrl) URL.revokeObjectURL(objectUrl);
		};
	}, [photoKey]);
	return url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: url,
		alt,
		className: cn("h-full w-full object-cover", className)
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("grid place-items-center bg-muted text-sm text-muted-foreground", className),
		children: failed ? "Photo unavailable" : "Loading photo…"
	});
}
//#endregion
export { StoredPhoto as t };
