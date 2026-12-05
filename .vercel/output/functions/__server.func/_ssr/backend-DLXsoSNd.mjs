import { i as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { C as RefreshCw, b as Send, d as Trash2, f as ThumbsUp, ot as Download, p as ThumbsDown, q as LoaderCircle, u as Unplug, w as Plus } from "../_libs/lucide-react.mjs";
import { o as PageHeader } from "./ui-bits-DEAOkuoy.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { n as useServerFn } from "./createSsrRpc-rGeMAp8f.mjs";
import { t as skyMateCall } from "./skymate-backend.functions-cRa6QLbP.mjs";
import { i as TabsTrigger$1, n as TabsContent$1, r as TabsList$1, t as Tabs$1 } from "../_libs/radix-ui__react-tabs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/backend-DLXsoSNd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Tabs = Tabs$1;
var TabsList = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsList$1, {
	ref,
	className: cn("inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground", className),
	...props
}));
TabsList.displayName = TabsList$1.displayName;
var TabsTrigger = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger$1, {
	ref,
	className: cn("inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow", className),
	...props
}));
TabsTrigger.displayName = TabsTrigger$1.displayName;
var TabsContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent$1, {
	ref,
	className: cn("mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", className),
	...props
}));
TabsContent.displayName = TabsContent$1.displayName;
function useSkyMate() {
	const call = useServerFn(skyMateCall);
	const [busy, setBusy] = (0, import_react.useState)(false), [error, setError] = (0, import_react.useState)(""), [notice, setNotice] = (0, import_react.useState)("");
	return {
		run: (0, import_react.useCallback)(async (action, success) => {
			setBusy(true);
			setError("");
			setNotice("");
			try {
				const r = await call({ data: action });
				if (!r.ok) {
					setError(r.error);
					return null;
				}
				if (success) setNotice(success);
				return {
					ok: true,
					data: JSON.parse(r.data)
				};
			} catch {
				setError("Please check the form and try again.");
				return null;
			} finally {
				setBusy(false);
			}
		}, [call]),
		busy,
		error,
		notice
	};
}
function MiniForm({ fields, submit, busy, onSubmit, initial }) {
	const [v, setV] = (0, import_react.useState)(initial ?? {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "grid gap-3 sm:grid-cols-2",
		onSubmit: async (e) => {
			e.preventDefault();
			if (await onSubmit(v)) setV(initial ?? {});
		},
		children: [fields.map(([name, label, type]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "block min-w-0 text-sm",
			children: [label, type === "textarea" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				required: true,
				value: v[name] ?? "",
				onChange: (e) => setV({
					...v,
					[name]: e.target.value
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				required: true,
				type: type ?? "text",
				autoComplete: type === "password" ? "off" : void 0,
				value: v[name] ?? "",
				onChange: (e) => setV({
					...v,
					[name]: e.target.value
				})
			})]
		}, name)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sm:col-span-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "submit",
				disabled: busy,
				children: [busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }), submit]
			})
		})]
	});
}
var Section = ({ title, children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
	className: "space-y-3 border-t pt-5",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		className: "text-xl",
		children: title
	}), children]
});
function Backend() {
	const { run, busy, error, notice } = useSkyMate();
	const [account, setAccount] = (0, import_react.useState)(null), [checked, setChecked] = (0, import_react.useState)(false);
	const reload = (0, import_react.useCallback)(async () => {
		const r = await run({ op: "load" });
		setAccount(r ? r.data : null);
		setChecked(true);
	}, [run]);
	(0, import_react.useEffect)(() => {
		reload();
	}, [reload]);
	const status = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"aria-live": "polite",
		children: [error && checked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			className: "rounded-xl bg-destructive/10 p-3 text-sm text-destructive",
			children: error
		}), notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "rounded-xl bg-primary/10 p-3 text-sm",
			children: notice
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Mobile & web",
				title: "SkyMate account"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Your account on the SkyMate mobile server. It is separate from your web sign-in, and your local journal is never uploaded."
			}),
			!checked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
				className: "animate-spin",
				"aria-label": "Loading"
			}) : !account ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, {
				run,
				busy,
				onConnected: reload,
				status
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedIn, {
				account,
				run,
				busy,
				reload,
				status,
				onLeave: () => setAccount(null)
			})
		]
	});
}
function SignedOut({ run, busy, onConnected, status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
		defaultValue: "login",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
				className: "no-scrollbar h-auto w-full justify-start overflow-x-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
						value: "login",
						children: "Sign in"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
						value: "register",
						children: "Create account"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
						value: "confirm",
						children: "Confirm email"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
						value: "reset",
						children: "Forgot password"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4",
				children: status
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
				value: "login",
				className: "pt-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniForm, {
					busy,
					submit: "Connect SkyMate",
					fields: [[
						"email",
						"Email",
						"email"
					], [
						"password",
						"Password",
						"password"
					]],
					onSubmit: async (v) => {
						const r = await run({
							op: "login",
							email: v["email"] ?? "",
							password: v["password"] ?? ""
						});
						if (r) await onConnected();
						return r;
					}
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
				value: "register",
				className: "pt-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniForm, {
					busy,
					submit: "Create SkyMate account",
					fields: [
						["firstName", "First name"],
						["lastName", "Last name"],
						[
							"email",
							"Email",
							"email"
						],
						[
							"password",
							"Password",
							"password"
						],
						[
							"confirmPassword",
							"Confirm password",
							"password"
						]
					],
					onSubmit: (v) => run({
						op: "register",
						firstName: v["firstName"] ?? "",
						lastName: v["lastName"] ?? "",
						email: v["email"] ?? "",
						password: v["password"] ?? "",
						confirmPassword: v["confirmPassword"] ?? ""
					}, "Account created. Check your email for the confirmation code, then use Confirm email.")
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
				value: "confirm",
				className: "space-y-6 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniForm, {
					busy,
					submit: "Confirm email",
					fields: [[
						"email",
						"Email",
						"email"
					], ["token", "Code from the email"]],
					onSubmit: (v) => run({
						op: "confirmEmail",
						email: v["email"] ?? "",
						token: v["token"] ?? ""
					}, "Email confirmed. You can sign in now.")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniForm, {
					busy,
					submit: "Resend code",
					fields: [[
						"email",
						"Email",
						"email"
					]],
					onSubmit: (v) => run({
						op: "resendConfirmation",
						email: v["email"] ?? ""
					}, "If the account exists, a new code was sent.")
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
				value: "reset",
				className: "space-y-6 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniForm, {
					busy,
					submit: "Send reset code",
					fields: [[
						"email",
						"Email",
						"email"
					]],
					onSubmit: (v) => run({
						op: "forgotPassword",
						email: v["email"] ?? ""
					}, "If the account exists, a reset code was sent.")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniForm, {
					busy,
					submit: "Set new password",
					fields: [
						[
							"email",
							"Email",
							"email"
						],
						["token", "Reset code"],
						[
							"newPassword",
							"New password",
							"password"
						],
						[
							"confirmPassword",
							"Confirm password",
							"password"
						]
					],
					onSubmit: (v) => run({
						op: "resetPassword",
						email: v["email"] ?? "",
						token: v["token"] ?? "",
						newPassword: v["newPassword"] ?? "",
						confirmPassword: v["confirmPassword"] ?? ""
					}, "Password changed. Sign in with the new password.")
				})]
			})
		]
	});
}
function SignedIn({ account, run, busy, reload, status, onLeave }) {
	const u = account.user, admin = account.roles.some((r) => /admin/i.test(r));
	const act = async (a, msg) => {
		const r = await run(a, msg);
		if (r) await reload();
		return r;
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-y py-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "truncate text-xl",
					children: [u.firstName, u.lastName].filter(Boolean).join(" ") || "SkyMate account"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "truncate text-sm text-muted-foreground",
					children: [
						u.email,
						u.emailConfirmed === false && " · email not confirmed",
						account.roles.length > 0 && ` · ${account.roles.join(", ")}`
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				disabled: busy,
				onClick: async () => {
					await run({ op: "logout" });
					onLeave();
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Unplug, {}), "Disconnect"]
			})]
		}),
		status,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
			defaultValue: "chats",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
					className: "no-scrollbar h-auto w-full justify-start overflow-x-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "chats",
							children: "Assistant"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "trips",
							children: "Trips"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "profile",
							children: "Profile"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "security",
							children: "Security"
						}),
						admin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "admin",
							children: "Admin"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "chats",
					className: "pt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chats, {
						account,
						run,
						busy,
						reload
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "trips",
					className: "pt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trips, {
						trips: account.trips,
						run
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "profile",
					className: "space-y-6 pt-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
							title: "Name",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniForm, {
								busy,
								submit: "Save name",
								initial: {
									firstName: u.firstName ?? "",
									lastName: u.lastName ?? ""
								},
								fields: [["firstName", "First name"], ["lastName", "Last name"]],
								onSubmit: (v) => act({
									op: "updateProfile",
									firstName: v["firstName"] ?? "",
									lastName: v["lastName"] ?? ""
								}, "Profile saved.")
							}, `${u.firstName}${u.lastName}`)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
							title: "Phone number",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: u.phoneNumber || "No phone number saved."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniForm, {
									busy,
									submit: "Save phone",
									fields: [[
										"phoneNumber",
										"Phone (+country code)",
										"tel"
									]],
									onSubmit: (v) => act({
										op: "setPhone",
										phoneNumber: v["phoneNumber"] ?? ""
									}, "Phone saved.")
								}),
								u.phoneNumber && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "outline",
									disabled: busy,
									onClick: () => void act({ op: "removePhone" }, "Phone removed."),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), "Remove phone"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
							title: "Travel preferences",
							children: [account.preferences.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "min-w-0 truncate text-sm",
									children: [
										p.type,
										" · ",
										p.interest,
										" · ",
										p.pace
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									"aria-label": `Delete preference ${p.interest}`,
									disabled: busy,
									onClick: () => void act({
										op: "deletePreference",
										id: p.id
									}),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
								})]
							}, p.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniForm, {
								busy,
								submit: "Add preference",
								fields: [
									["type", "Type (e.g. Leisure)"],
									["interest", "Interest (e.g. History)"],
									["pace", "Pace (Relaxed, Balanced, Packed)"]
								],
								onSubmit: (v) => act({
									op: "savePreference",
									type: v["type"] ?? "",
									interest: v["interest"] ?? "",
									pace: v["pace"] ?? ""
								}, "Preference added.")
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "security",
					className: "space-y-6 pt-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
							title: "Change password",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniForm, {
								busy,
								submit: "Change password",
								fields: [
									[
										"currentPassword",
										"Current password",
										"password"
									],
									[
										"newPassword",
										"New password",
										"password"
									],
									[
										"confirmPassword",
										"Confirm new password",
										"password"
									]
								],
								onSubmit: (v) => run({
									op: "changePassword",
									currentPassword: v["currentPassword"] ?? "",
									newPassword: v["newPassword"] ?? "",
									confirmPassword: v["confirmPassword"] ?? ""
								}, "Password changed.")
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
							title: "Change email",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniForm, {
								busy,
								submit: "Send confirmation",
								fields: [[
									"newEmail",
									"New email",
									"email"
								], [
									"currentPassword",
									"Current password",
									"password"
								]],
								onSubmit: (v) => run({
									op: "changeEmail",
									newEmail: v["newEmail"] ?? "",
									currentPassword: v["currentPassword"] ?? ""
								}, "Check the new inbox for the confirmation code.")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniForm, {
								busy,
								submit: "Confirm new email",
								fields: [[
									"newEmail",
									"New email",
									"email"
								], ["token", "Code from the email"]],
								onSubmit: (v) => act({
									op: "confirmEmailChange",
									userId: u.id ?? 0,
									newEmail: v["newEmail"] ?? "",
									token: v["token"] ?? ""
								}, "Email updated.")
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
							title: "Sessions",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								disabled: busy,
								onClick: async () => {
									if (await run({ op: "logoutAll" })) onLeave();
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Unplug, {}), "Sign out on all devices"]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
							title: "Delete SkyMate account",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Permanently deletes the mobile account and its server data. Your web account and this device's journal stay."
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniForm, {
								busy,
								submit: "Delete permanently",
								fields: [[
									"password",
									"Password to confirm",
									"password"
								]],
								onSubmit: async (v) => {
									if (!window.confirm("Delete your SkyMate mobile account permanently?")) return null;
									const r = await run({
										op: "deleteAccount",
										password: v["password"] ?? ""
									});
									if (r) onLeave();
									return r;
								}
							})]
						})
					]
				}),
				admin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "admin",
					className: "pt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Admin, {
						run,
						busy
					})
				})
			]
		})
	] });
}
function Trips({ trips, run }) {
	const [detail, setDetail] = (0, import_react.useState)(null);
	if (!trips.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted-foreground",
		children: "No trips in this SkyMate account yet. Trips are created in the mobile app."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-2",
		children: trips.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "block w-full rounded-xl border p-3 text-left hover:bg-muted",
			onClick: async () => {
				const r = await run({
					op: "trip",
					id: t.id
				});
				if (r) setDetail(r.data);
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-lg",
					children: t.destination
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						t.startDate?.slice(0, 10),
						" · ",
						t.daysNumber,
						" days · ",
						t.travellersCount ?? 1,
						" travellers · ",
						t.budget,
						" ",
						t.currency,
						" · ",
						t.pace
					]
				}),
				detail?.id === t.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-xs",
					children: [
						"Trip #",
						detail.id,
						" loaded from SkyMate · pace ",
						detail.pace ?? "not set"
					]
				})
			]
		}, t.id))
	});
}
function Chats({ account, run, busy, reload }) {
	const [id, setId] = (0, import_react.useState)(), [messages, setMessages] = (0, import_react.useState)([]), [content, setContent] = (0, import_react.useState)(""), [tripId, setTripId] = (0, import_react.useState)("");
	const open = async (chatId) => {
		const r = await run({
			op: "messages",
			id: chatId
		});
		if (r) {
			setId(chatId);
			setMessages(r.data);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm",
					children: ["Link to trip", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "mt-1 block h-10 rounded-md border bg-background px-2",
						value: tripId,
						onChange: (e) => setTripId(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "General chat"
						}), account.trips.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: t.id,
							children: t.destination
						}, t.id))]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					disabled: busy,
					onClick: async () => {
						const r = await run({
							op: "createConversation",
							...tripId ? { tripId: Number(tripId) } : {}
						});
						if (r) {
							await reload();
							const c = r.data;
							if (c?.id) await open(c.id);
						}
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "New conversation"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: account.chats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: id === c.id ? "secondary" : "outline",
						disabled: busy,
						onClick: () => void open(c.id),
						children: c.title || `Conversation ${c.id}`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "icon",
						variant: "ghost",
						"aria-label": `Delete ${c.title || "conversation"}`,
						disabled: busy,
						onClick: async () => {
							if (!window.confirm("Delete this conversation?")) return;
							if (await run({
								op: "deleteConversation",
								id: c.id
							})) {
								if (id === c.id) {
									setId(void 0);
									setMessages([]);
								}
								await reload();
							}
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
					})]
				}, c.id))
			}),
			id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-live": "polite",
				className: "space-y-3",
				children: messages.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "border-l-2 pl-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-muted-foreground",
							children: m.role === "User" ? "You" : "SkyMate"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							dir: "auto",
							className: "whitespace-pre-wrap break-words",
							children: m.content
						}),
						m.role === "Assistant" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1 flex gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "icon",
								variant: m.isHelpful === true ? "secondary" : "ghost",
								"aria-label": "Helpful",
								disabled: busy,
								onClick: async () => {
									if (await run({
										op: "feedback",
										id,
										messageId: m.id,
										isHelpful: true
									})) await open(id);
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsUp, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "icon",
								variant: m.isHelpful === false ? "secondary" : "ghost",
								"aria-label": "Not helpful",
								disabled: busy,
								onClick: async () => {
									if (await run({
										op: "feedback",
										id,
										messageId: m.id,
										isHelpful: false
									})) await open(id);
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsDown, {})
							})]
						})
					]
				}, m.id))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: async (e) => {
					e.preventDefault();
					if (!content.trim()) return;
					if (await run({
						op: "sendMessage",
						id,
						content
					})) {
						setContent("");
						await open(id);
					}
				},
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					"aria-label": "Message SkyMate",
					dir: "auto",
					value: content,
					onChange: (e) => setContent(e.target.value),
					placeholder: "Ask SkyMate…"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "submit",
					disabled: busy || !content.trim(),
					children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {}), "Send"]
				})]
			})] })
		]
	});
}
function Admin({ run, busy }) {
	const [entries, setEntries] = (0, import_react.useState)(null), [edit, setEdit] = (0, import_react.useState)(null);
	const load = (0, import_react.useCallback)(async () => {
		const r = await run({ op: "kbList" });
		if (r) setEntries(r.data);
	}, [run]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					disabled: busy,
					onClick: async () => {
						if (await run({ op: "kbSeed" }, "Default knowledge added.")) await load();
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {}), "Add default knowledge"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					disabled: busy,
					onClick: async () => {
						const r = await run({ op: "exportTraining" });
						if (!r) return;
						const url = URL.createObjectURL(new Blob([JSON.stringify(r.data, null, 2)], { type: "application/json" }));
						const a = document.createElement("a");
						a.href = url;
						a.download = "skymate-training-data.json";
						a.click();
						URL.revokeObjectURL(url);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {}), "Export anonymized training data"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
				title: edit ? `Edit: ${edit.title}` : "New knowledge entry",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniForm, {
					busy,
					submit: edit ? "Save entry" : "Add entry",
					initial: {
						title: edit?.title ?? "",
						content: edit?.content ?? ""
					},
					fields: [["title", "Title"], [
						"content",
						"Content",
						"textarea"
					]],
					onSubmit: async (v) => {
						const r = await run({
							op: "kbSave",
							...edit ? { id: edit.id } : {},
							title: v["title"] ?? "",
							content: v["content"] ?? "",
							isActive: edit?.isActive ?? true
						}, "Saved.");
						if (r) {
							setEdit(null);
							await load();
						}
						return r;
					}
				}, edit?.id ?? "new"), edit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: () => setEdit(null),
					children: "Cancel edit"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Knowledge base",
				children: entries === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Loading…"
				}) : entries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No entries yet."
				}) : entries.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-b py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "min-w-0 text-left",
						onClick: () => setEdit(k),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "truncate font-medium",
							children: [k.title, !k.isActive && " (inactive)"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "line-clamp-2 text-sm text-muted-foreground",
							children: k.content
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "ghost",
							disabled: busy,
							onClick: async () => {
								if (await run({
									op: "kbSave",
									id: k.id,
									title: k.title ?? "",
									content: k.content ?? "",
									isActive: !k.isActive
								})) await load();
							},
							children: k.isActive ? "Disable" : "Enable"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "icon",
							variant: "ghost",
							"aria-label": `Delete ${k.title}`,
							disabled: busy,
							onClick: async () => {
								if (window.confirm("Delete this entry?") && await run({
									op: "kbDelete",
									id: k.id
								})) await load();
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
						})]
					})]
				}, k.id))
			})
		]
	});
}
//#endregion
export { Backend as component };
