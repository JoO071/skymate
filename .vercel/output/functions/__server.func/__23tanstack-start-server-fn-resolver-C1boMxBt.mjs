//#region node_modules/.nitro/vite/services/ssr/assets/__23tanstack-start-server-fn-resolver-C1boMxBt.js
var manifest = {
	"07af12756b8d4ce8207fc9ea60fbc4d6de1c3454bcf7fb17e9d6cb22b6b03e3a": {
		functionName: "getRates_createServerFn_handler",
		importer: () => import("./_ssr/tools.functions-Dp59XYpl.mjs")
	},
	"35257148d48bde440baf6dc68c7899ee9812659abf0767620013eaf1bdae59eb": {
		functionName: "planTripWithAI_createServerFn_handler",
		importer: () => import("./_ssr/ai-planner.functions-Bf024P9n.mjs")
	},
	"3aca1ea66100a438db7ec47307501634e52641f2aee3f82566d247ce4c8467cc": {
		functionName: "skyMateCall_createServerFn_handler",
		importer: () => import("./_ssr/skymate-backend.functions-DCOUUcVZ.mjs")
	},
	"5b01f327797b05f71fadea0df3c918e792cb02cdc51d49da93c091514c4c5cc5": {
		functionName: "translateOnline_createServerFn_handler",
		importer: () => import("./_ssr/translation.functions-DWm6eHRI.mjs")
	},
	"8c90d46f19347dc6eb554371817d0ca3267967968a59b2cb5b8deda869be6bfe": {
		functionName: "sendAssistantMessage_createServerFn_handler",
		importer: () => import("./_ssr/assistant.functions-DW6rsNoE.mjs")
	},
	"b5a2656f388b0059c0f9d3a4d8f32f35f0ed85dcbbce4736bd2d04c556f1553d": {
		functionName: "getWeather_createServerFn_handler",
		importer: () => import("./_ssr/tools.functions-Dp59XYpl.mjs")
	}
};
async function getServerFnById(id, access) {
	const serverFnInfo = manifest[id];
	if (!serverFnInfo) throw new Error("Server function info not found for " + id);
	const fnModule = serverFnInfo.module ??= await serverFnInfo.importer();
	if (!fnModule) throw new Error("Server function module not resolved for " + id);
	const action = fnModule[serverFnInfo.functionName];
	if (!action) throw new Error("Server function module export not resolved for serverFn ID: " + id);
	return action;
}
//#endregion
export { getServerFnById as t };
