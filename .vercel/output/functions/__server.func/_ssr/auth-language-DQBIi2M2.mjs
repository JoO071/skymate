import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { i as useApp, n as actions } from "./store-Chb6tScu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-language-DQBIi2M2.js
var import_jsx_runtime = require_jsx_runtime();
function AuthLanguagePicker({ language, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "group",
		"aria-label": "Language / اللغة",
		className: "flex shrink-0 gap-1 rounded-full border bg-card p-1",
		dir: "ltr",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			size: "sm",
			variant: language === "en" ? "secondary" : "ghost",
			"aria-pressed": language === "en",
			lang: "en",
			onClick: () => onChange("en"),
			children: "English"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			type: "button",
			size: "sm",
			variant: language === "ar" ? "secondary" : "ghost",
			"aria-pressed": language === "ar",
			lang: "ar",
			onClick: () => onChange("ar"),
			children: "العربية"
		})]
	});
}
function normalizeAuthLanguage(value) {
	return value === "ar" ? "ar" : "en";
}
function useAuthLanguage() {
	const language = useApp((s) => normalizeAuthLanguage(s.authLanguage));
	const text = (english, arabic) => language === "ar" ? arabic : english;
	return {
		language,
		text,
		setLanguage: (value) => actions.update({ authLanguage: value })
	};
}
var ARABIC_ERRORS = {
	"Enter a valid email address.": "أدخل بريدًا إلكترونيًا صحيحًا.",
	"Enter your password.": "أدخل كلمة المرور.",
	"Enter your full name.": "أدخل اسمك الكامل.",
	"Use at least 12 characters.": "استخدم 12 حرفًا على الأقل.",
	"Passwords do not match.": "كلمتا المرور غير متطابقتين.",
	"Accept the Terms and Privacy Policy to continue.": "وافق على الشروط وسياسة الخصوصية للمتابعة.",
	"Invalid login credentials": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
	"Email not confirmed": "يرجى تأكيد بريدك الإلكتروني أولًا.",
	"User already registered": "هذا البريد الإلكتروني مسجل بالفعل."
};
function authErrorText(error, language) {
	return error && language === "ar" ? ARABIC_ERRORS[error] ?? "تعذر إكمال الطلب. حاول مرة أخرى." : error;
}
//#endregion
export { authErrorText as n, useAuthLanguage as r, AuthLanguagePicker as t };
