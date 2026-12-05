import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { t as supabase } from "./client-B8tMqQFA.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { f as destinationById, i as DESTINATIONS, n as CATEGORIES } from "./data-BMezslX1.mjs";
import { s as motion } from "../_libs/framer-motion+[...].mjs";
import { Tt as BadgeCheck, d as Trash2, s as Users, z as MapPin } from "../_libs/lucide-react.mjs";
import { i as EmptyState, l as rise, o as PageHeader, u as stagger } from "./ui-bits-DEAOkuoy.mjs";
import { t as Input } from "./input-B8Q2ztVi.mjs";
import { t as Textarea } from "./textarea-kko37XEX.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as useAuth } from "./useAuth-8SEiiXeQ.mjs";
import { i as listMine, r as listApproved, t as PRICE_TIERS } from "./community-CZOY5Sl2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/community-Blg1j0u-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SpotCard({ s, mine }) {
	const qc = useQueryClient();
	const d = destinationById(s.destination_id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.article, {
		variants: rise,
		whileHover: { y: -3 },
		className: "rounded-3xl bg-card p-4 shadow-soft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-1 flex items-center gap-2 text-xs text-muted-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5" }),
					d?.name ?? s.destination_id,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-auto",
						children: PRICE_TIERS[s.price_tier] ?? ""
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-sans text-base font-semibold",
				children: s.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: s.description
			}),
			s.tip && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm",
				children: ["💡 ", s.tip]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap items-center gap-2 text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-secondary px-2 py-0.5 text-secondary-foreground",
						children: CATEGORIES.find((c) => c.id === s.category)?.label ?? s.category
					}),
					s.family_friendly && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-accent px-2 py-0.5 text-accent-foreground",
						children: "Family friendly"
					}),
					s.status === "approved" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-1 text-teal",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeCheck, { className: "h-3.5 w-3.5" }), "Verified by moderators"]
					}),
					mine && s.status !== "approved" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: s.status === "rejected" ? "text-destructive" : "text-muted-foreground",
						children: s.status === "pending" ? "Waiting for review" : `Rejected${s.review_note ? `: ${s.review_note}` : ""}`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ml-auto text-muted-foreground",
						children: ["by ", s.author_name]
					}),
					mine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "icon",
						variant: "ghost",
						"aria-label": "Delete my spot",
						onClick: async () => {
							await supabase.from("community_spots").delete().eq("id", s.id);
							qc.invalidateQueries({ queryKey: ["spots"] });
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
					})
				]
			}),
			s.lat != null && s.lng != null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "mt-2 inline-block text-sm text-teal underline",
				target: "_blank",
				rel: "noreferrer",
				href: `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`,
				children: "Directions"
			})
		]
	});
}
function SubmitForm({ userId, email }) {
	const qc = useQueryClient();
	const [f, setF] = (0, import_react.useState)({
		name: "",
		description: "",
		tip: "",
		category: "nature",
		destination_id: "goa",
		price_tier: 1,
		family_friendly: false,
		author_name: email.split("@")[0] ?? "Traveller",
		lat: "",
		lng: ""
	});
	const m = useMutation({
		mutationFn: async () => {
			const { error } = await supabase.from("community_spots").insert({
				...f,
				user_id: userId,
				lat: f.lat ? Number(f.lat) : null,
				lng: f.lng ? Number(f.lng) : null
			});
			if (error) throw error;
		},
		onSuccess: () => {
			toast.success("Sent for review — a moderator will approve it soon.");
			setF({
				...f,
				name: "",
				description: "",
				tip: "",
				lat: "",
				lng: ""
			});
			qc.invalidateQueries({ queryKey: ["spots"] });
		},
		onError: (e) => toast.error(e instanceof Error ? e.message : "Could not submit")
	});
	const locate = () => navigator.geolocation?.getCurrentPosition((p) => setF({
		...f,
		lat: p.coords.latitude.toFixed(5),
		lng: p.coords.longitude.toFixed(5)
	}), () => toast.error("Location unavailable"));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "grid gap-3 rounded-3xl bg-card p-5 shadow-soft sm:grid-cols-2",
		onSubmit: (e) => {
			e.preventDefault();
			m.mutate();
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-semibold sm:col-span-2",
				children: "Share a spot"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				required: true,
				minLength: 2,
				maxLength: 120,
				"aria-label": "Spot name",
				placeholder: "Spot name",
				value: f.name,
				onChange: (e) => setF({
					...f,
					name: e.target.value
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				"aria-label": "Your display name",
				placeholder: "Display name",
				value: f.author_name,
				onChange: (e) => setF({
					...f,
					author_name: e.target.value
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				"aria-label": "Destination",
				value: f.destination_id,
				onChange: (e) => setF({
					...f,
					destination_id: e.target.value
				}),
				className: "h-10 rounded-md border bg-card px-3 text-sm",
				children: DESTINATIONS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: d.id,
					children: d.name
				}, d.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				"aria-label": "Category",
				value: f.category,
				onChange: (e) => setF({
					...f,
					category: e.target.value
				}),
				className: "h-10 rounded-md border bg-card px-3 text-sm",
				children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: c.id,
					children: c.label
				}, c.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				required: true,
				"aria-label": "Description",
				placeholder: "What makes it special?",
				className: "sm:col-span-2",
				value: f.description,
				onChange: (e) => setF({
					...f,
					description: e.target.value
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				"aria-label": "Tip",
				placeholder: "Insider tip (optional)",
				className: "sm:col-span-2",
				value: f.tip,
				onChange: (e) => setF({
					...f,
					tip: e.target.value
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				"aria-label": "Price tier",
				value: f.price_tier,
				onChange: (e) => setF({
					...f,
					price_tier: Number(e.target.value)
				}),
				className: "h-10 rounded-md border bg-card px-3 text-sm",
				children: PRICE_TIERS.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: i,
					children: p
				}, p))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex items-center gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: f.family_friendly,
					onChange: (e) => setF({
						...f,
						family_friendly: e.target.checked
					})
				}), "Family friendly"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2 sm:col-span-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						"aria-label": "Latitude",
						placeholder: "Latitude",
						value: f.lat,
						onChange: (e) => setF({
							...f,
							lat: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						"aria-label": "Longitude",
						placeholder: "Longitude",
						value: f.lng,
						onChange: (e) => setF({
							...f,
							lng: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: locate,
						children: "Use my location"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				disabled: m.isPending,
				className: "sm:col-span-2",
				children: "Submit for review"
			})
		]
	});
}
function CommunityPage() {
	const { user, isAdmin, ready } = useAuth();
	const approved = useQuery({
		queryKey: ["spots", "approved"],
		queryFn: listApproved
	});
	const mine = useQuery({
		queryKey: [
			"spots",
			"mine",
			user?.id
		],
		queryFn: () => listMine(user.id),
		enabled: Boolean(user)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				eyebrow: "Shared by travellers",
				title: "Community spots",
				children: isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "sun",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/admin",
						children: "Moderation queue"
					})
				})
			}),
			ready && !user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl bg-secondary p-5 text-secondary-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-semibold",
					children: "Want to share a place?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm",
					children: [
						"Browsing is open to everyone. ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/auth",
							className: "underline",
							children: "Sign in"
						}),
						" to submit spots for moderator approval."
					]
				})]
			}),
			user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubmitForm, {
				userId: user.id,
				email: user.email ?? ""
			}),
			user && (mine.data?.length ?? 0) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-3 text-2xl font-semibold",
				children: "My submissions"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
				variants: stagger,
				initial: "hidden",
				animate: "show",
				className: "grid gap-4 sm:grid-cols-2",
				children: mine.data.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpotCard, {
					s,
					mine: true
				}, s.id))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-3 text-2xl font-semibold",
				children: "Approved spots"
			}), approved.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Loading…"
			}) : approved.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-destructive",
				children: "Couldn't load community spots. Check your connection."
			}) : approved.data.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {}),
				title: "No community spots yet",
				body: "Be the first to share a favourite place."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
				variants: stagger,
				initial: "hidden",
				animate: "show",
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
				children: approved.data.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpotCard, { s }, s.id))
			})] })
		]
	});
}
//#endregion
export { CommunityPage as component };
