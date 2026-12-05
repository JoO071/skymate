import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { t as supabase } from "./client-B8tMqQFA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAuth-8SEiiXeQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/** Current signed-in user plus admin flag (read from the protected roles table). */
function useAuth() {
	const [user, setUser] = (0, import_react.useState)(null);
	const [isAdmin, setIsAdmin] = (0, import_react.useState)(false);
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let alive = true;
		const load = async (u) => {
			if (!alive) return;
			setUser(u);
			if (u) {
				const { data } = await supabase.rpc("has_role", {
					_user_id: u.id,
					_role: "admin"
				});
				if (alive) setIsAdmin(Boolean(data));
			} else setIsAdmin(false);
			if (alive) setReady(true);
		};
		supabase.auth.getUser().then(({ data }) => load(data.user));
		const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
			if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") load(session?.user ?? null);
		});
		return () => {
			alive = false;
			sub.subscription.unsubscribe();
		};
	}, []);
	return {
		user,
		isAdmin,
		ready
	};
}
//#endregion
export { useAuth as t };
