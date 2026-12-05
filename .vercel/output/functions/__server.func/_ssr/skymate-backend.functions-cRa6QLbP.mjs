import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createSsrRpc } from "./createSsrRpc-rGeMAp8f.mjs";
import { t as skyMateAction } from "./skymate-actions-nrb8OK4q.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/skymate-backend.functions-cRa6QLbP.js
/** Single entry point for the SkyMate mobile backend; the session lives in HttpOnly cookies and never reaches the browser. */
var skyMateCall = createServerFn({ method: "POST" }).inputValidator((input) => skyMateAction.parse(input)).handler(createSsrRpc("3aca1ea66100a438db7ec47307501634e52641f2aee3f82566d247ce4c8467cc"));
//#endregion
export { skyMateCall as t };
