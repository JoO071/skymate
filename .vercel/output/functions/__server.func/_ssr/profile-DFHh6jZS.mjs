import { i as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { t as supabase } from "./client-B8tMqQFA.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as COUNTRIES } from "./data-BMezslX1.mjs";
import { i as useApp, n as actions, r as uid } from "./store-Chb6tScu.mjs";
import { E as Phone, Et as Award, H as Mail, M as Monitor, Tt as BadgeCheck, U as LogOut, _ as Smartphone, d as Trash2, j as Moon, l as UserRound, m as Sun, mt as ChevronRight, q as LoaderCircle, y as ShieldCheck } from "../_libs/lucide-react.mjs";
import { o as PageHeader, t as AnimatedNumber } from "./ui-bits-DEAOkuoy.mjs";
import { i as savePhoto, n as deletePhoto, t as clearPhotos } from "./photos-WUG2Ghtt.mjs";
import { t as StoredPhoto } from "./StoredPhoto-DPKO53EY.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { r as travelAnalytics, t as achievements } from "./analytics-zm11Q_DU.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { i as DialogTitle, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-CDUZnB4Q.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as useServerFn } from "./createSsrRpc-rGeMAp8f.mjs";
import { t as useAuth } from "./useAuth-8SEiiXeQ.mjs";
import { t as skyMateCall } from "./skymate-backend.functions-cRa6QLbP.mjs";
import { n as SwitchThumb, t as Switch$1 } from "../_libs/radix-ui__react-switch.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/profile-DFHh6jZS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Switch = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch$1, {
	className: cn("peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input", className),
	...props,
	ref,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SwitchThumb, { className: cn("pointer-events-none block h-4 w-4 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0") })
}));
Switch.displayName = Switch$1.displayName;
function Row({ icon: Icon, label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-t py-3 first:border-t-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
			className: "h-4 w-4 shrink-0 text-teal",
			"aria-hidden": true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "truncate text-sm font-medium",
				children: value
			})]
		})]
	});
}
var fmt = (d) => d ? new Date(d).toLocaleDateString(void 0, {
	year: "numeric",
	month: "short",
	day: "numeric"
}) : "—";
function AccountDetails() {
	const { user, isAdmin, ready } = useAuth();
	const call = useServerFn(skyMateCall);
	const [sky, setSky] = (0, import_react.useState)(null);
	const [skyChecked, setSkyChecked] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let alive = true;
		call({ data: { op: "load" } }).then((r) => {
			if (alive) {
				setSky(r.ok ? JSON.parse(r.data) : null);
				setSkyChecked(true);
			}
		}).catch(() => {
			if (alive) setSkyChecked(true);
		});
		return () => {
			alive = false;
		};
	}, [call]);
	const provider = user?.app_metadata?.provider;
	const providerLabel = provider === "google" ? "Google" : provider === "email" ? "Email & password" : provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : "—";
	const skyName = sky ? [sky.user.firstName, sky.user.lastName].filter(Boolean).join(" ") || "SkyMate traveller" : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "account-heading",
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			id: "account-heading",
			className: "text-xl font-semibold",
			children: "Account"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 md:grid-cols-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border bg-card p-5 shadow-soft",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-sans font-semibold",
						children: "SkyMate web account"
					}), user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary",
						children: isAdmin ? "Admin" : "Member"
					})]
				}), !ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex items-center gap-2 text-sm text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), "Checking your account…"]
				}) : user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						icon: Mail,
						label: "Email",
						value: user.email ?? "—"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						icon: ShieldCheck,
						label: "Sign-in method",
						value: providerLabel
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						icon: BadgeCheck,
						label: "Email status",
						value: user.email_confirmed_at ? "Verified" : "Not verified yet"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						icon: UserRound,
						label: "Member since",
						value: fmt(user.created_at)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							variant: "outline",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/reset-password",
								children: "Change password"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "ghost",
							onClick: async () => {
								await supabase.auth.signOut();
								toast.success("Signed out");
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {}), "Sign out"]
						})]
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Sign in to use the AI planner, assistant chats and community spots. Your trips and journal stay on this device either way."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					size: "sm",
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/auth",
						search: { next: "/profile" },
						children: "Sign in or create account"
					})
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border bg-card p-5 shadow-soft",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "flex items-center gap-2 font-sans font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "h-4 w-4 text-teal" }), "SkyMate mobile account"]
					}), sky && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-teal/10 px-2.5 py-0.5 text-xs font-medium text-teal",
						children: "Connected"
					})]
				}), !skyChecked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex items-center gap-2 text-sm text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }), "Checking connection…"]
				}) : sky ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						icon: UserRound,
						label: "Name",
						value: skyName
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						icon: Mail,
						label: "Email",
						value: `${sky.user.email ?? "—"}${sky.user.emailConfirmed === false ? " · not verified" : ""}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						icon: Phone,
						label: "Phone",
						value: sky.user.phoneNumber || "Not added"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						icon: ShieldCheck,
						label: "Activity",
						value: `${sky.trips.length} trips · ${sky.chats.length} conversations${sky.roles.length ? ` · ${sky.roles.join(", ")}` : ""}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						variant: "outline",
						className: "mt-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/backend",
							children: ["Manage mobile account", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {})]
						})
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Link your SkyMate mobile account to see its profile, trips and assistant conversations here."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					size: "sm",
					variant: "outline",
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/backend",
						children: "Connect mobile account"
					})
				})] })]
			})]
		})]
	});
}
var THEMES = [
	{
		id: "system",
		label: "System",
		icon: Monitor
	},
	{
		id: "light",
		label: "Light",
		icon: Sun
	},
	{
		id: "dark",
		label: "Dark",
		icon: Moon
	}
];
function Profile() {
	const s = useApp((x) => x);
	const a = travelAnalytics(s);
	const badges = achievements(s);
	const [clear, setClear] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function photo(file, field) {
		const key = uid();
		try {
			await savePhoto(key, file);
			actions.update({ [field]: key });
			const old = s[field];
			if (old) await deletePhoto(old);
		} catch {
			toast.error("Couldn't save this photo.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "You",
				title: "Profile & settings"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "overflow-hidden rounded-xl border bg-card shadow-soft",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-36 bg-linear-to-br from-primary/80 via-teal/60 to-secondary sm:h-44",
					children: s.coverKey && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoredPhoto, {
						photoKey: s.coverKey,
						alt: "Profile cover"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "-mt-12 grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-card bg-primary font-display text-4xl text-primary-foreground",
							children: s.avatarKey ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoredPhoto, {
								photoKey: s.avatarKey,
								alt: "Avatar"
							}) : (s.name.slice(0, 1) || "S").toUpperCase()
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate font-display text-2xl",
								children: s.name || "Traveller"
							}), s.bio && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "line-clamp-2 text-sm text-muted-foreground",
								children: s.bio
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-4 text-center",
							children: [
								["Level", a.level],
								["XP", a.xp],
								["Badges", badges.filter((b) => b.unlocked).length]
							].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-xl text-primary",
								children: v
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: k
							})] }, k))
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountDetails, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-semibold",
						children: "Personal details"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm",
							children: ["Avatar", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								"aria-label": "Avatar photo",
								type: "file",
								accept: "image/*",
								onChange: (e) => {
									const f = e.target.files?.[0];
									if (f) photo(f, "avatarKey");
								}
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm",
							children: ["Cover", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								"aria-label": "Cover photo",
								type: "file",
								accept: "image/*",
								onChange: (e) => {
									const f = e.target.files?.[0];
									if (f) photo(f, "coverKey");
								}
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: ["Display name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							"aria-label": "Display name",
							value: s.name,
							onChange: (e) => actions.update({ name: e.target.value })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: ["Bio", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							"aria-label": "Bio",
							value: s.bio,
							onChange: (e) => actions.update({ bio: e.target.value })
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-3 text-xl font-semibold",
				children: "Home country"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: COUNTRIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					"aria-pressed": s.country === c.code,
					variant: s.country === c.code ? "default" : "outline",
					onClick: () => actions.update({ country: c.code }),
					children: [
						c.flag,
						" ",
						c.name
					]
				}, c.code))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-3 text-xl font-semibold",
				children: "Theme"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				role: "radiogroup",
				"aria-label": "Theme",
				children: THEMES.map(({ id, label, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					role: "radio",
					"aria-checked": s.theme === id,
					variant: s.theme === id ? "default" : "outline",
					onClick: () => actions.update({ theme: id }),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {}), label]
				}, id))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-3 text-xl font-semibold",
					children: "Privacy"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted-foreground",
					children: "Personal data stays on this device. Maps and guide photos need the internet; no journal uploads."
				}),
				[
					{
						k: "preciseLocation",
						label: "Precise location"
					},
					{
						k: "shareJournal",
						label: "Journal sharing preference"
					},
					{
						k: "usageStats",
						label: "Local usage insights"
					}
				].map(({ k, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-t py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						id: `privacy-${k}`,
						children: label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
						"aria-labelledby": `privacy-${k}`,
						checked: s.privacy[k],
						onCheckedChange: (v) => actions.update({ privacy: {
							...s.privacy,
							[k]: v
						} })
					})]
				}, k))
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-3 text-xl font-semibold",
					children: "Notifications"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted-foreground",
					children: "Reminder preferences are saved locally. Background push notifications are not connected."
				}),
				[{
					k: "tripReminders",
					label: "Trip reminders"
				}, {
					k: "journalReminders",
					label: "Journal reminders"
				}].map(({ k, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-t py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						id: k,
						children: label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
						"aria-labelledby": k,
						checked: s.notifications[k],
						onCheckedChange: (v) => actions.update({ notifications: {
							...s.notifications,
							[k]: v
						} })
					})]
				}, k))
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-4 text-2xl font-semibold",
					children: "Travel analytics"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
					children: [
						["Visits", a.places.length],
						["Photos", a.photos],
						["Completed stops", a.completed],
						["Dishes tried", s.foodTried.length]
					].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg bg-card p-4 shadow-soft",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatedNumber, {
							value: Number(v),
							className: "font-display text-3xl text-primary"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: k
						})]
					}, k))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 space-y-2",
					children: [
						"heritage",
						"nature",
						"market",
						"spiritual",
						"experience",
						"food"
					].map((cat) => {
						const count = a.places.filter((p) => p.category === cat).length;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-24 capitalize",
									children: cat
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("progress", {
									"aria-label": `${cat} visits`,
									value: count,
									max: Math.max(1, a.places.length),
									className: "h-2 flex-1 accent-primary"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: count })
							]
						}, cat);
					})
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "mb-4 text-2xl font-semibold",
				children: [
					"Achievements · ",
					badges.filter((b) => b.unlocked).length,
					"/14"
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: badges.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-3 rounded-lg border bg-card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, { className: b.unlocked ? "text-sun" : "text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-sans font-semibold",
						children: b.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							Math.min(b.value, b.goal),
							" / ",
							b.goal,
							" ",
							b.unit,
							" · ",
							b.unlocked ? "Earned" : "In progress"
						]
					})] })]
				}, b.name))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "border-t pt-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-semibold",
					children: "About SkyMate"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "An offline-first travel journal and local planner. World guides with source credits. Costs, ratings and seasonal guidance are illustrative; confirm tickets, weather and opening times before travel. Online AI text translation and selected offline travel phrases are available."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				onClick: () => setClear(true),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), "Clear my data"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: clear,
				onOpenChange: setClear,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Clear all personal data?" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "This removes trips, memories, photos, visits, favorites and settings from this device. It cannot be undone." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							disabled: busy,
							onClick: () => setClear(false),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "destructive",
							disabled: busy,
							onClick: async () => {
								setBusy(true);
								try {
									await clearPhotos();
									actions.clear();
									setClear(false);
									toast.success("Personal data cleared");
								} catch {
									toast.error("Couldn't clear photo storage. Please try again.");
								} finally {
									setBusy(false);
								}
							},
							children: "Confirm clear data"
						})]
					})
				] })
			})
		]
	});
}
//#endregion
export { Profile as component };
