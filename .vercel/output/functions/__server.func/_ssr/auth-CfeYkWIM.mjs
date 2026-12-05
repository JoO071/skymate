import { i as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { t as supabase } from "./client-B8tMqQFA.mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as actions } from "./store-Chb6tScu.mjs";
import { G as LockKeyhole, Ot as ArrowRight, R as MapPinned, _t as Check, it as EyeOff, kt as ArrowLeft, q as LoaderCircle, rt as Eye, y as ShieldCheck } from "../_libs/lucide-react.mjs";
import { a as Img } from "./ui-bits-DEAOkuoy.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as useAuth } from "./useAuth-8SEiiXeQ.mjs";
import { n as SkyMateMark, t as SkyMateLogo } from "./SkyMateLogo-CbWM14so.mjs";
import { a as validateAuthForm, i as setSessionPreference, r as passwordScore, t as clearSessionPreference } from "./auth-rules-B0z7TQFZ.mjs";
import { n as authHero, t as Route } from "./auth-CS8KNuou.mjs";
import { n as authErrorText, r as useAuthLanguage, t as AuthLanguagePicker } from "./auth-language-DQBIi2M2.mjs";
import { n as LovableMark, t as createLovableAuth } from "../_libs/lovable.dev__cloud-auth-js.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-CfeYkWIM.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var lovableAuth = createLovableAuth();
var lovable = { auth: { signInWithOAuth: async (provider, opts) => {
	const result = await lovableAuth.signInWithOAuth(provider, {
		...opts,
		extraParams: { ...opts?.extraParams }
	});
	if (result.redirected) return result;
	if (result.error) return result;
	try {
		await supabase.auth.setSession(result.tokens);
	} catch (e) {
		return { error: e instanceof Error ? e : new Error(String(e)) };
	}
	return result;
} } };
var GoogleG = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
	"aria-hidden": "true",
	width: "18",
	height: "18",
	viewBox: "0 0 24 24",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			fill: "#4285F4",
			d: "M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			fill: "#34A853",
			d: "M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			fill: "#FBBC05",
			d: "M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			fill: "#EA4335",
			d: "M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
		})
	]
});
function Field({ label, error, children }) {
	const { language } = useAuthLanguage();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block text-sm font-semibold text-foreground",
		children: [
			label,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2",
				children
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				role: "alert",
				className: "mt-1.5 block text-xs font-medium text-destructive",
				children: authErrorText(error, language)
			})
		]
	});
}
function AuthPage() {
	const navigate = useNavigate();
	const { language, text: t, setLanguage } = useAuthLanguage();
	const { next = "/" } = Route.useSearch();
	const { user } = useAuth();
	const [mode, setMode] = (0, import_react.useState)("in");
	const [email, setEmail] = (0, import_react.useState)("");
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirmPassword, setConfirmPassword] = (0, import_react.useState)("");
	const [remember, setRemember] = (0, import_react.useState)(true);
	const [acceptedTerms, setAcceptedTerms] = (0, import_react.useState)(false);
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [errors, setErrors] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		if (user && next !== "/") window.location.assign(next);
	}, [user, next]);
	const changeMode = (nextMode) => {
		setMode(nextMode);
		setErrors({});
		setPassword("");
		setConfirmPassword("");
		setAcceptedTerms(false);
	};
	const submit = async (e) => {
		e.preventDefault();
		const nextErrors = validateAuthForm({
			mode,
			email,
			password,
			fullName,
			confirmPassword,
			acceptedTerms
		});
		setErrors(nextErrors);
		if (Object.keys(nextErrors).length) return;
		setBusy(true);
		try {
			if (mode === "forgot") {
				const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
				if (error) throw error;
				toast.success(t("Check your email for a secure reset link.", "راجع بريدك الإلكتروني للحصول على رابط استعادة آمن."));
			} else if (mode === "up") {
				const { error } = await supabase.auth.signUp({
					email: email.trim(),
					password,
					options: {
						data: { full_name: fullName.trim() },
						emailRedirectTo: new URL(next, window.location.origin).href
					}
				});
				if (error) throw error;
				setSessionPreference(remember);
				actions.update({ name: fullName.trim() });
				toast.success(t("Your account is created. Check your email to confirm it.", "تم إنشاء حسابك. افتح بريدك الإلكتروني لتأكيده."));
			} else {
				const { error } = await supabase.auth.signInWithPassword({
					email: email.trim(),
					password
				});
				if (error) throw error;
				setSessionPreference(remember);
				if (next !== "/") window.location.assign(next);
				else navigate({ to: "/" });
			}
		} catch (err) {
			toast.error(authErrorText(err instanceof Error ? err.message : "Something went wrong. Please try again.", language));
		} finally {
			setBusy(false);
		}
	};
	const social = async (provider) => {
		setBusy(true);
		try {
			setSessionPreference(true);
			const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: new URL(next, window.location.origin).href });
			if (result.error) {
				toast.error(authErrorText(result.error.message ?? "Sign-in failed", language));
				return;
			}
			if (result.redirected) return;
			if (next !== "/") window.location.assign(next);
			else navigate({ to: "/" });
		} catch (err) {
			toast.error(authErrorText(err instanceof Error ? err.message : "Social sign-in is unavailable right now.", language));
		} finally {
			setBusy(false);
		}
	};
	if (user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		lang: language,
		dir: language === "ar" ? "rtl" : "ltr",
		className: "grid min-h-screen place-items-center bg-background px-5",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "w-full max-w-md rounded-3xl bg-card p-8 text-center shadow-lift",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-6 flex justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthLanguagePicker, {
						language,
						onChange: setLanguage
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkyMateMark, { className: "mx-auto h-14 w-14" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-6 text-xs font-bold uppercase tracking-[0.18em] text-teal",
					children: t("Welcome back", "أهلًا بعودتك")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 text-3xl",
					children: t("You're signed in", "تم تسجيل دخولك")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: user.email
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 grid gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/",
							children: [t("Continue to SkyMate", "المتابعة إلى SkyMate"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => {
							clearSessionPreference();
							supabase.auth.signOut();
						},
						children: t("Sign out", "تسجيل الخروج")
					})]
				})
			]
		})
	});
	if (!authHero) return null;
	const strength = passwordScore(password);
	const title = mode === "up" ? t("Make room for your next journey", "ابدأ رحلتك القادمة") : mode === "forgot" ? t("Find your way back", "استعد حسابك") : t("Welcome back, traveller", "أهلًا بعودتك، يا مسافر");
	const subtitle = mode === "up" ? t("Create your account to shape plans, save conversations and share discoveries.", "أنشئ حسابك لتخطيط الرحلات وحفظ المحادثات ومشاركة اكتشافاتك.") : mode === "forgot" ? t("Enter your account email and we'll send you a secure reset link.", "أدخل بريد حسابك وسنرسل لك رابطًا آمنًا لاستعادة كلمة المرور.") : t("Your plans, places and possibilities are right here.", "خططك وأماكنك المفضلة ورحلتك القادمة في مكان واحد.");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		lang: language,
		dir: language === "ar" ? "rtl" : "ltr",
		className: "min-h-screen bg-background lg:grid lg:grid-cols-[1.05fr_0.95fr]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "relative hidden min-h-screen overflow-hidden lg:block",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
					src: authHero.image,
					alt: `${authHero.name}, ${authHero.region}`,
					gradient: authHero.gradient,
					className: "absolute inset-0 h-full",
					eager: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-scrim" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute inset-0 flex flex-col justify-between p-10 text-on-image xl:p-14",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						"aria-label": "SkyMate home",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkyMateLogo, {})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "max-w-xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-bold uppercase tracking-[0.24em] text-sun",
								children: t("The world is waiting", "العالم في انتظارك")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "mt-4 text-5xl font-semibold leading-[1.05] xl:text-6xl",
								children: [
									t("Collect moments,", "اجمع اللحظات،"),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									t("not just pins.", "وليس الأماكن فقط.")
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-5 max-w-md text-base leading-7 opacity-85",
								children: t("From a saved idea to a day-by-day journey, SkyMate keeps every part of your adventure within reach.", "من فكرة محفوظة إلى خطة يومية، كل تفاصيل مغامرتك قريبة منك مع SkyMate.")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-8 flex flex-wrap gap-3 text-xs font-semibold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2 rounded-full bg-on-image/15 px-4 py-2 backdrop-blur",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPinned, { className: "h-4 w-4" }), t("24 curated destinations", "وجهات مختارة بعناية")]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2 rounded-full bg-on-image/15 px-4 py-2 backdrop-blur",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4" }), t("Private on-device journal", "مذكرات خاصة على جهازك")]
								})]
							})
						]
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "flex min-h-screen flex-col px-5 py-5 sm:px-10 lg:px-14 xl:px-20",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthLanguagePicker, {
						language,
						onChange: setLanguage
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/",
						className: "ms-auto inline-flex h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), t("Back to exploring", "العودة للاستكشاف")]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-8",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold uppercase tracking-[0.2em] text-teal",
									children: t("Your next chapter", "رحلتك القادمة")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "mt-3 text-4xl font-semibold leading-tight",
									children: title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-sm leading-6 text-muted-foreground",
									children: subtitle
								})
							]
						}),
						mode !== "forgot" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-2 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: "outline",
								className: "h-12 rounded-xl",
								disabled: busy,
								onClick: () => void social("google"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleG, {}), "Google"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: "outline",
								className: "h-12 rounded-xl",
								disabled: busy,
								onClick: () => void social("lovable"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LovableMark, {}), "Lovable"]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "my-6 flex items-center gap-3 text-xs text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-border" }),
								t("OR CONTINUE WITH EMAIL", "أو المتابعة بالبريد الإلكتروني"),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-border" })
							]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							noValidate: true,
							onSubmit: (e) => void submit(e),
							className: "space-y-4",
							children: [
								mode === "up" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: t("Full name", "الاسم الكامل"),
									error: errors.fullName,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										autoComplete: "name",
										"aria-label": t("Full name", "الاسم الكامل"),
										"aria-invalid": Boolean(errors.fullName),
										placeholder: "Ahmed Tarek",
										value: fullName,
										onChange: (e) => setFullName(e.target.value),
										className: "h-12 rounded-xl bg-card px-4"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: t("Email address", "البريد الإلكتروني"),
									error: errors.email,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										dir: "ltr",
										type: "email",
										inputMode: "email",
										autoComplete: "email",
										"aria-label": t("Email address", "البريد الإلكتروني"),
										"aria-invalid": Boolean(errors.email),
										placeholder: "you@example.com",
										value: email,
										onChange: (e) => setEmail(e.target.value),
										className: "h-12 rounded-xl bg-card px-4"
									})
								}),
								mode !== "forgot" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: t("Password", "كلمة المرور"),
									error: errors.password,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											type: showPassword ? "text" : "password",
											autoComplete: mode === "up" ? "new-password" : "current-password",
											"aria-label": t("Password", "كلمة المرور"),
											"aria-invalid": Boolean(errors.password),
											placeholder: mode === "up" ? t("At least 12 characters", "12 حرفًا على الأقل") : t("Your password", "كلمة المرور"),
											value: password,
											onChange: (e) => setPassword(e.target.value),
											className: "h-12 rounded-xl bg-card px-4 pe-12"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											type: "button",
											size: "icon",
											variant: "ghost",
											"aria-label": showPassword ? t("Hide password", "إخفاء كلمة المرور") : t("Show password", "إظهار كلمة المرور"),
											onClick: () => setShowPassword((value) => !value),
											className: "absolute end-1 top-1 h-10 w-10",
											children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {})
										})]
									})
								}),
								mode === "up" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [password && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl bg-muted p-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex gap-1",
										"aria-label": `Password strength ${strength} of 4`,
										children: [
											1,
											2,
											3,
											4
										].map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("h-1.5 flex-1 rounded-full", step <= strength ? strength < 3 ? "bg-sun" : "bg-teal" : "bg-border") }, step))
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-xs text-muted-foreground",
										children: t("Mix upper and lower case, numbers and symbols for a stronger password.", "استخدم حروفًا وأرقامًا ورموزًا لكلمة مرور أقوى.")
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: t("Confirm password", "تأكيد كلمة المرور"),
									error: errors.confirmPassword,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: showPassword ? "text" : "password",
										autoComplete: "new-password",
										"aria-label": t("Confirm password", "تأكيد كلمة المرور"),
										"aria-invalid": Boolean(errors.confirmPassword),
										placeholder: t("Type your password again", "أعد إدخال كلمة المرور"),
										value: confirmPassword,
										onChange: (e) => setConfirmPassword(e.target.value),
										className: "h-12 rounded-xl bg-card px-4"
									})
								})] }),
								mode === "in" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex min-h-11 cursor-pointer items-center gap-2 text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: remember,
											onChange: (e) => setRemember(e.target.checked),
											className: "h-4 w-4 accent-primary"
										}), t("Keep me signed in", "تذكر تسجيل دخولي")]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => changeMode("forgot"),
										className: "min-h-11 text-sm font-semibold text-teal hover:underline",
										children: t("Forgot password?", "نسيت كلمة المرور؟")
									})]
								}),
								mode === "up" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex cursor-pointer items-start gap-3 text-sm leading-6",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: acceptedTerms,
											onChange: (e) => setAcceptedTerms(e.target.checked),
											className: "mt-1 h-4 w-4 shrink-0 accent-primary"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											t("I agree to the ", "أوافق على "),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/terms",
												className: "font-semibold text-teal underline",
												children: t("Terms", "الشروط")
											}),
											t(" and ", " و"),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/privacy",
												className: "font-semibold text-teal underline",
												children: t("Privacy Policy", "سياسة الخصوصية")
											}),
											t(".", ".")
										] })]
									}),
									errors.terms && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										role: "alert",
										className: "mt-1 text-xs text-destructive",
										children: authErrorText(errors.terms, language)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 pl-7 text-xs leading-5 text-muted-foreground",
										children: t("Your travel journal stays on your device. Account conversations are private to you.", "مذكرات رحلاتك تبقى على جهازك. محادثات حسابك خاصة بك.")
									})
								] }),
								mode === "up" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex min-h-11 cursor-pointer items-center gap-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: remember,
										onChange: (e) => setRemember(e.target.checked),
										className: "h-4 w-4 accent-primary"
									}), t("Keep me signed in on this device", "تذكر دخولي على هذا الجهاز")]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "submit",
									size: "lg",
									disabled: busy,
									className: "h-13 w-full rounded-xl",
									children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : mode === "up" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, {}), busy ? t("Please wait…", "يرجى الانتظار…") : mode === "up" ? t("Create my account", "إنشاء حسابي") : mode === "forgot" ? t("Send reset link", "إرسال رابط الاستعادة") : t("Log in to SkyMate", "دخول إلى SkyMate")]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-6 text-center text-sm text-muted-foreground",
							children: mode === "in" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [t("New to SkyMate? ", "جديد في SkyMate؟ "), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 font-bold text-teal hover:underline",
								onClick: () => changeMode("up"),
								children: t("Create an account", "إنشاء حساب")
							})] }) : mode === "up" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [t("Already have an account? ", "لديك حساب بالفعل؟ "), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 font-bold text-teal hover:underline",
								onClick: () => changeMode("in"),
								children: t("Log in", "تسجيل الدخول")
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 font-bold text-teal hover:underline",
								onClick: () => changeMode("in"),
								children: t("Back to log in", "العودة لتسجيل الدخول")
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-center text-xs text-muted-foreground",
					children: [t("By continuing, you agree to thoughtful, safe travel. ", "بالاستمرار، أنت توافق على السفر المسؤول والآمن. "), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/privacy",
						className: "underline",
						children: t("How we protect your data", "كيف نحمي بياناتك")
					})]
				})
			]
		})]
	});
}
//#endregion
export { AuthPage as component };
