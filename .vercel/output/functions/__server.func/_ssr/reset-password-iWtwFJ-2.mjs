import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { t as supabase } from "./client-B8tMqQFA.mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { it as EyeOff, q as LoaderCircle, rt as Eye } from "../_libs/lucide-react.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as SkyMateLogo } from "./SkyMateLogo-CbWM14so.mjs";
import { o as validatePasswordReset } from "./auth-rules-B0z7TQFZ.mjs";
import { n as authErrorText, r as useAuthLanguage, t as AuthLanguagePicker } from "./auth-language-DQBIi2M2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reset-password-iWtwFJ-2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Reset() {
	const navigate = useNavigate();
	const { language, text: t, setLanguage } = useAuthLanguage();
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)("");
	const [show, setShow] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [errors, setErrors] = (0, import_react.useState)({});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		lang: language,
		dir: language === "ar" ? "rtl" : "ltr",
		className: "grid min-h-screen place-items-center bg-background px-5 py-10",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			noValidate: true,
			className: "w-full max-w-md rounded-3xl bg-card p-6 shadow-lift sm:p-8",
			onSubmit: async (e) => {
				e.preventDefault();
				const nextErrors = validatePasswordReset(password, confirm);
				setErrors(nextErrors);
				if (Object.keys(nextErrors).length) return;
				setBusy(true);
				const { error } = await supabase.auth.updateUser({ password });
				setBusy(false);
				if (error) {
					toast.error(authErrorText(error.message, language));
					return;
				}
				toast.success(t("Password updated. Welcome back to SkyMate.", "تم تحديث كلمة المرور. أهلًا بعودتك إلى SkyMate."));
				navigate({ to: "/" });
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-6 flex justify-end",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthLanguagePicker, {
						language,
						onChange: setLanguage
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkyMateLogo, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-8 text-xs font-bold uppercase tracking-[0.18em] text-teal",
					children: t("Account recovery", "استعادة الحساب")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 text-3xl",
					children: t("Choose a new password", "اختر كلمة مرور جديدة")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm leading-6 text-muted-foreground",
					children: t("Use at least 12 characters. A unique phrase with numbers and symbols works best.", "استخدم 12 حرفًا على الأقل. اختر عبارة مميزة تحتوي على أرقام ورموز.")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-6 block text-sm font-semibold",
					children: [
						t("New password", "كلمة المرور الجديدة"),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative mt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: show ? "text" : "password",
								autoComplete: "new-password",
								"aria-label": t("New password", "كلمة المرور الجديدة"),
								"aria-invalid": Boolean(errors.password),
								value: password,
								onChange: (e) => setPassword(e.target.value),
								className: "h-12 rounded-xl pe-12"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								size: "icon",
								variant: "ghost",
								"aria-label": show ? t("Hide password", "إخفاء كلمة المرور") : t("Show password", "إظهار كلمة المرور"),
								onClick: () => setShow((value) => !value),
								className: "absolute end-1 top-1 h-10 w-10",
								children: show ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {})
							})]
						}),
						errors.password && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							role: "alert",
							className: "mt-1 block text-xs text-destructive",
							children: authErrorText(errors.password, language)
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-4 block text-sm font-semibold",
					children: [
						t("Confirm new password", "تأكيد كلمة المرور الجديدة"),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: show ? "text" : "password",
							autoComplete: "new-password",
							"aria-label": t("Confirm new password", "تأكيد كلمة المرور الجديدة"),
							"aria-invalid": Boolean(errors.confirmPassword),
							value: confirm,
							onChange: (e) => setConfirm(e.target.value),
							className: "mt-2 h-12 rounded-xl"
						}),
						errors.confirmPassword && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							role: "alert",
							className: "mt-1 block text-xs text-destructive",
							children: authErrorText(errors.confirmPassword, language)
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "submit",
					disabled: busy,
					className: "mt-6 h-12 w-full rounded-xl",
					children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }), t("Save new password", "حفظ كلمة المرور الجديدة")]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/auth",
					className: "mt-4 block text-center text-sm font-semibold text-teal hover:underline",
					children: t("Back to log in", "العودة لتسجيل الدخول")
				})
			]
		})
	});
}
//#endregion
export { Reset as component };
