import { i as __toESM } from "../_runtime.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { s as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpVlou2Z.mjs";
import { t as supabase } from "./client-B8tMqQFA.mjs";
import { C as useRouter, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useLocation, v as createFileRoute, x as useNavigate, y as createRootRouteWithContext } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Route$26 } from "../_._lovable.oauth.consent-DIYRX64Z.mjs";
import { r as COUNTRIES } from "./data-BMezslX1.mjs";
import { i as useApp, n as actions } from "./store-Chb6tScu.mjs";
import { t as Route$27 } from "../_id-UYQS7WOZ.mjs";
import { c as MotionConfig, r as useReducedMotion, s as motion } from "../_libs/framer-motion+[...].mjs";
import { $ as House, B as MapPinPlus, Ct as BookImage, I as MessageCircle, L as Map, O as PanelLeftOpen, Q as Languages, St as BookOpen, T as Plane, U as LogOut, W as LogIn, X as LayoutGrid, Z as Layers, _t as Check, c as User, ct as Compass, dt as Circle, et as Heart, ft as CircleUser, gt as ChevronDown, j as Moon, k as PanelLeftClose, m as Sun, mt as ChevronRight, n as Wrench, o as UtensilsCrossed, s as Users, t as X, vt as ChartNoAxesColumn, wt as Bell, xt as CalendarDays } from "../_libs/lucide-react.mjs";
import { t as StoredPhoto } from "./StoredPhoto-DPKO53EY.mjs";
import { t as Route$28 } from "../_id-XirYrbYG.mjs";
import { a as DialogOverlay, c as DialogTrigger, i as DialogDescription, n as DialogClose, o as DialogPortal, r as DialogContent, s as DialogTitle, t as Dialog } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { t as Route$29 } from "../_id-CsrOFcus.mjs";
import { t as Route$30 } from "../_threadId-BiD-wTg_.mjs";
import { n as createTanStackOAuthProtectedResourceMetadataHandler, t as createTanStackMcpHandler } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { r as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { t as useAuth } from "./useAuth-8SEiiXeQ.mjs";
import { t as SkyMateLogo } from "./SkyMateLogo-CbWM14so.mjs";
import { n as enforceSessionPreference } from "./auth-rules-B0z7TQFZ.mjs";
import { t as Route$31 } from "./auth-CS8KNuou.mjs";
import { a as DropdownMenuItemIndicator, c as DropdownMenuRadioGroup$1, d as DropdownMenuSubContent$1, f as DropdownMenuSubTrigger$1, i as DropdownMenuItem$1, l as DropdownMenuRadioItem$1, n as DropdownMenuCheckboxItem$1, o as DropdownMenuLabel$1, p as DropdownMenuTrigger$1, r as DropdownMenuContent$1, s as DropdownMenuPortal, t as DropdownMenu$1, u as DropdownMenuSeparator$1 } from "../_libs/@radix-ui/react-dropdown-menu+[...].mjs";
import { t as Route$32 } from "./bucket-BnqGwHkA.mjs";
import { t as Route$33 } from "./explore-BWGYshTD.mjs";
import { t as Route$34 } from "./map-BuLNrBwb.mjs";
import { t as Route$35 } from "./new-DEgvZhrl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-DrC66Vw9.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-BCZ7F6xs.css";
var Sheet = Dialog;
var SheetTrigger = DialogTrigger;
var SheetPortal = DialogPortal;
var SheetOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {
	className: cn("fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props,
	ref
}));
SheetOverlay.displayName = DialogOverlay.displayName;
var sheetVariants = cva("fixed z-50 gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out", {
	variants: { side: {
		top: "inset-x-0 top-0 border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
		bottom: "inset-x-0 bottom-0 border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
		left: "inset-y-0 left-0 h-full w-3/4 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm",
		right: "inset-y-0 right-0 h-full w-3/4 border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm"
	} },
	defaultVariants: { side: "right" }
});
var SheetContent = import_react.forwardRef(({ side = "right", className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
	ref,
	className: cn(sheetVariants({ side }), className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
		className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background cursor-pointer transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Close"
		})]
	}), children]
})] }));
SheetContent.displayName = DialogContent.displayName;
var SheetHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-2 text-center sm:text-left", className),
	...props
});
SheetHeader.displayName = "SheetHeader";
var SheetFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
SheetFooter.displayName = "SheetFooter";
var SheetTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
	ref,
	className: cn("text-lg font-semibold text-foreground", className),
	...props
}));
SheetTitle.displayName = DialogTitle.displayName;
var SheetDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
SheetDescription.displayName = DialogDescription.displayName;
var DropdownMenu = DropdownMenu$1;
var DropdownMenuTrigger = DropdownMenuTrigger$1;
var DropdownMenuRadioGroup = DropdownMenuRadioGroup$1;
var DropdownMenuSubTrigger = import_react.forwardRef(({ className, inset, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuSubTrigger$1, {
	ref,
	className: cn("flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent data-[state=open]:bg-accent [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", inset && "pl-8", className),
	...props,
	children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "ml-auto" })]
}));
DropdownMenuSubTrigger.displayName = DropdownMenuSubTrigger$1.displayName;
var DropdownMenuSubContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSubContent$1, {
	ref,
	className: cn("z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--radix-dropdown-menu-content-transform-origin)", className),
	...props
}));
DropdownMenuSubContent.displayName = DropdownMenuSubContent$1.displayName;
var DropdownMenuContent = import_react.forwardRef(({ className, sideOffset = 4, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuPortal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuContent$1, {
	ref,
	sideOffset,
	className: cn("z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-[8rem] overflow-y-auto overflow-x-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md", "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--radix-dropdown-menu-content-transform-origin)", className),
	...props
}) }));
DropdownMenuContent.displayName = DropdownMenuContent$1.displayName;
var DropdownMenuItem = import_react.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem$1, {
	ref,
	className: cn("relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&>svg]:size-4 [&>svg]:shrink-0", inset && "pl-8", className),
	...props
}));
DropdownMenuItem.displayName = DropdownMenuItem$1.displayName;
var DropdownMenuCheckboxItem = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuCheckboxItem$1, {
	ref,
	className: cn("relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItemIndicator, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }) })
	}), children]
}));
DropdownMenuCheckboxItem.displayName = DropdownMenuCheckboxItem$1.displayName;
var DropdownMenuRadioItem = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuRadioItem$1, {
	ref,
	className: cn("relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItemIndicator, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "h-2 w-2 fill-current" }) })
	}), children]
}));
DropdownMenuRadioItem.displayName = DropdownMenuRadioItem$1.displayName;
var DropdownMenuLabel = import_react.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuLabel$1, {
	ref,
	className: cn("px-2 py-1.5 text-sm font-semibold", inset && "pl-8", className),
	...props
}));
DropdownMenuLabel.displayName = DropdownMenuLabel$1.displayName;
var DropdownMenuSeparator = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator$1, {
	ref,
	className: cn("-mx-1 my-1 h-px bg-muted", className),
	...props
}));
DropdownMenuSeparator.displayName = DropdownMenuSeparator$1.displayName;
var DropdownMenuShortcut = ({ className, ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("ml-auto text-xs tracking-widest opacity-60", className),
		...props
	});
};
DropdownMenuShortcut.displayName = "DropdownMenuShortcut";
var skymate_assistant_png_asset_default = {
	version: 1,
	asset_id: "6812d809-2c28-4aee-8804-2d81f7db497a",
	project_id: "71b50851-7e10-43c6-a663-5c3824217ad0",
	url: "/__l5e/assets-v1/6812d809-2c28-4aee-8804-2d81f7db497a/skymate-assistant.png",
	r2_key: "a/v1/71b50851-7e10-43c6-a663-5c3824217ad0/6812d809-2c28-4aee-8804-2d81f7db497a/skymate-assistant.png",
	original_filename: "skymate-assistant.png",
	size: 319515,
	content_type: "image/png",
	created_at: "2026-12-04T23:21:20Z"
};
var NAV = [
	{
		to: "/",
		label: "Home",
		icon: House
	},
	{
		to: "/explore",
		label: "Explore",
		icon: Compass
	},
	{
		to: "/bucket",
		label: "Bucket list",
		icon: Heart
	},
	{
		to: "/seasons",
		label: "Best time to visit",
		icon: CalendarDays
	},
	{
		to: "/states",
		label: "Regions",
		icon: Layers
	},
	{
		to: "/community",
		label: "Community",
		icon: Users
	},
	{
		to: "/trips",
		label: "Trips",
		icon: Plane
	},
	{
		to: "/map",
		label: "Map",
		icon: Map
	},
	{
		to: "/travels",
		label: "My Travels",
		icon: BookImage
	},
	{
		to: "/my-places",
		label: "My places",
		icon: MapPinPlus
	},
	{
		to: "/analytics",
		label: "Analytics",
		icon: ChartNoAxesColumn
	},
	{
		to: "/assistant",
		label: "SkyMate AI",
		icon: MessageCircle
	},
	{
		to: "/tools",
		label: "Travel tools",
		icon: Wrench
	},
	{
		to: "/translator",
		label: "Translator",
		icon: Languages
	},
	{
		to: "/phrasebook",
		label: "Phrasebook",
		icon: BookOpen
	},
	{
		to: "/conversation",
		label: "Conversation",
		icon: Languages
	},
	{
		to: "/food",
		label: "Food",
		icon: UtensilsCrossed
	},
	{
		to: "/notifications",
		label: "Notifications",
		icon: Bell
	},
	{
		to: "/profile",
		label: "Profile",
		icon: User
	},
	{
		to: "/auth",
		label: "Account",
		icon: CircleUser
	},
	{
		to: "/backend",
		label: "Connected SkyMate",
		icon: Users
	}
];
var MOBILE = [
	"/",
	"/explore",
	"/trips",
	"/assistant",
	"/map"
];
var MOBILE_NAV = NAV.filter((item) => MOBILE.includes(item.to)).sort((a, b) => MOBILE.indexOf(a.to) - MOBILE.indexOf(b.to));
var BARE_ROUTES = [
	"/onboarding",
	"/.lovable/oauth/consent",
	"/auth",
	"/reset-password",
	"/terms",
	"/privacy"
];
function ThemeSync() {
	const theme = useApp((s) => s.theme);
	(0, import_react.useEffect)(() => {
		const mq = window.matchMedia("(prefers-color-scheme: dark)");
		const apply = () => document.documentElement.classList.toggle("dark", theme === "dark" || theme === "system" && mq.matches);
		apply();
		mq.addEventListener("change", apply);
		return () => mq.removeEventListener("change", apply);
	}, [theme]);
	(0, import_react.useEffect)(() => {
		if (enforceSessionPreference()) supabase.auth.signOut();
	}, []);
	return null;
}
function isActive(path, to) {
	return to === "/" ? path === "/" : path.startsWith(to);
}
function AppShell({ children }) {
	const { pathname } = useLocation();
	const navigate = useNavigate();
	const onboarded = useApp((s) => s.onboarded);
	const country = useApp((s) => s.country);
	const theme = useApp((s) => s.theme);
	const avatarKey = useApp((s) => s.avatarKey);
	const userName = useApp((s) => s.name);
	const [railOpen, setRailOpen] = (0, import_react.useState)(true);
	const [shortcutsOpen, setShortcutsOpen] = (0, import_react.useState)(false);
	const { user, ready } = useAuth();
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	const reduce = useReducedMotion();
	const signOut = async () => {
		setSigningOut(true);
		const { error } = await supabase.auth.signOut();
		setSigningOut(false);
		if (error) toast.error("Could not sign out. Please try again.");
		else toast.success("Signed out");
	};
	(0, import_react.useEffect)(() => {
		if (BARE_ROUTES.includes(pathname)) return;
		if (!onboarded) {
			const raw = window.localStorage.getItem("travel-explorer:v1");
			try {
				if (!raw || !JSON.parse(raw).onboarded) navigate({ to: "/onboarding" });
			} catch {
				navigate({ to: "/onboarding" });
			}
		}
	}, [
		onboarded,
		pathname,
		navigate
	]);
	if (BARE_ROUTES.includes(pathname)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
	const c = COUNTRIES.find((x) => x.code === country);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("app-frame min-h-screen", railOpen && "rail-open"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "travel-contours",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
					viewBox: "0 0 1000 800",
					fill: "none",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M-100 240C180 20 270 420 590 140S1100 260 1200 40M-100 270C180 50 270 450 590 170S1100 290 1200 70M-100 300C180 80 270 480 590 200S1100 320 1200 100M-100 650C170 400 490 880 790 610S1100 520 1200 420" })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "#main",
				className: "sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[1000] focus:rounded-full focus:bg-card focus:px-4 focus:py-2",
				children: "Skip to content"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.aside, {
				id: "desktop-navigation",
				"aria-label": "Desktop navigation",
				"aria-hidden": !railOpen,
				inert: !railOpen,
				animate: { x: railOpen ? 0 : -256 },
				transition: {
					duration: reduce ? 0 : .36,
					ease: [
						.22,
						1,
						.36,
						1
					]
				},
				className: "fixed inset-y-0 left-0 z-40 hidden w-64 flex-col overflow-y-auto bg-sidebar px-4 py-6 text-sidebar-foreground lg:flex",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "mb-8 px-2",
						"aria-label": "SkyMate home",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkyMateLogo, {})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						"aria-label": "Main",
						className: "flex flex-1 flex-col gap-1",
						children: NAV.map(({ to, label, icon: Icon }) => {
							const active = isActive(pathname, to);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to,
								className: cn("relative flex h-11 items-center gap-3 rounded-2xl px-3 text-sm font-medium transition-colors", active ? "text-sidebar-accent-foreground" : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"),
								children: [
									active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
										layoutId: "side-active",
										className: "absolute inset-0 rounded-2xl bg-sidebar-accent",
										transition: {
											type: "spring",
											stiffness: 400,
											damping: 34
										}
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
										className: cn("relative h-5 w-5", active && "text-sidebar-primary"),
										"aria-hidden": true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "relative",
										children: label
									})
								]
							}, to);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-sidebar-accent p-4 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-lg",
							children: "Ready when you are"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sidebar-foreground/75",
							children: "Your places, trips and journal stay saved on this device."
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "sticky top-0 z-30 border-b bg-background/85 backdrop-blur",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-h-16 flex-wrap items-center gap-1.5 px-3 py-2 sm:gap-3 sm:px-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							className: "hidden shrink-0 lg:inline-flex",
							"aria-label": railOpen ? "Hide navigation" : "Show navigation",
							"aria-expanded": railOpen,
							"aria-controls": "desktop-navigation",
							onClick: () => setRailOpen((v) => !v),
							children: [railOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelLeftClose, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelLeftOpen, {}), railOpen ? "Hide menu" : "Show menu"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/",
							className: "flex shrink-0 items-center gap-2 lg:hidden",
							"aria-label": "SkyMate home",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sm:hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkyMateLogo, { compact: true })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkyMateLogo, {})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "secondary",
								className: "ml-auto h-10 shrink-0 gap-1 rounded-full px-2.5 sm:h-11 sm:px-3",
								"aria-label": `Country: ${c?.name ?? ""}. Change country`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": true,
										children: c?.flag
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: c?.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "h-4 w-4 opacity-60" })
								]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
							align: "end",
							className: "max-h-96 w-60 overflow-y-auto",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuLabel, { children: "Explore a country" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuRadioGroup, {
									value: country,
									onValueChange: (v) => {
										actions.update({ country: v });
										navigate({ to: "/explore" });
									},
									children: COUNTRIES.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuRadioItem, {
										value: x.code,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": true,
											className: "mr-2",
											children: x.flag
										}), x.name]
									}, x.code))
								})
							]
						})] }),
						user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "secondary",
							className: "h-10 shrink-0 gap-1 rounded-full px-2.5 text-xs sm:h-11 sm:px-3 sm:text-sm",
							"aria-label": "Sign out",
							disabled: signingOut,
							onClick: () => void signOut(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sign out" })]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "secondary",
							className: "h-10 shrink-0 gap-1 rounded-full px-2.5 text-xs sm:h-11 sm:px-3 sm:text-sm",
							disabled: !ready,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/auth",
								search: { next: pathname },
								"aria-label": "Log in",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Log in" })]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							size: "icon",
							type: "button",
							onClick: () => actions.update({ theme: theme === "dark" ? "light" : "dark" }),
							"aria-label": "Toggle dark theme",
							className: "h-10 w-10 shrink-0 sm:h-11 sm:w-11",
							children: theme === "dark" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, { className: "h-5 w-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, { className: "h-5 w-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/profile",
							"aria-label": "Open your profile",
							className: "grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-primary sm:h-10 sm:w-10 font-display text-lg text-primary-foreground ring-2 ring-background shadow-soft",
							children: avatarKey ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoredPhoto, {
								photoKey: avatarKey,
								alt: ""
							}) : (userName.slice(0, 1) || "S").toUpperCase()
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				id: "main",
				className: "w-full min-w-0 px-4 pb-48 pt-6 sm:px-6 lg:pb-28",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
					initial: {
						opacity: reduce ? 1 : 0,
						y: reduce ? 0 : 10
					},
					animate: {
						opacity: 1,
						y: 0
					},
					transition: {
						duration: reduce ? 0 : .35,
						ease: [
							.22,
							1,
							.36,
							1
						]
					},
					children
				}, pathname)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-40 flex items-center gap-3 lg:bottom-6 lg:right-6",
				"aria-label": "Quick access",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
					open: shortcutsOpen,
					onOpenChange: setShortcutsOpen,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "icon",
							className: "h-12 w-12 bg-card shadow-lift",
							"aria-label": "All sections",
							title: "All sections",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, { className: "size-5" })
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
						side: "bottom",
						className: "mx-auto max-h-[85dvh] max-w-2xl overflow-y-auto rounded-t-3xl pb-[calc(1.5rem+env(safe-area-inset-bottom))]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "All sections" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, {
							className: "sr-only",
							children: "SkyMate navigation"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
							"aria-label": "All sections",
							className: "mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3",
							children: NAV.map(({ to, label, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: isActive(pathname, to) ? "secondary" : "ghost",
								className: "h-auto min-h-16 justify-start whitespace-normal rounded-lg px-3 py-3 text-left",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to,
									onClick: () => setShortcutsOpen(false),
									"aria-current": isActive(pathname, to) ? "page" : void 0,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-5 text-teal" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
								})
							}, to))
						})]
					})]
				}), !pathname.startsWith("/assistant") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					size: "icon",
					className: "h-14 w-14 overflow-hidden bg-card p-0 shadow-lift ring-4 ring-background hover:bg-card",
					title: "Ask SkyMate AI",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/assistant",
						"aria-label": "Ask SkyMate AI",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: skymate_assistant_png_asset_default.url,
							alt: "",
							width: 56,
							height: 56,
							className: "h-full w-full object-cover"
						})
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				"aria-label": "Main",
				className: "fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mx-auto grid max-w-md grid-cols-5",
					children: MOBILE_NAV.map(({ to, label, icon: Icon }) => {
						const active = isActive(pathname, to);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to,
							className: cn("relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium", active ? "text-primary" : "text-muted-foreground"),
							children: [
								active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
									layoutId: "bottom-active",
									className: "absolute top-0 h-1 w-8 rounded-full bg-sun"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "h-5 w-5",
									"aria-hidden": true
								}),
								to === "/assistant" ? "AI Mate" : label
							]
						}) }, to);
					})
				})
			})
		]
	});
}
var Toaster$1 = ({ ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message: describeThrown(error),
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
var MAX_SERIALIZED_LENGTH = 2e3;
function describeThrown(error) {
	if (error instanceof Response) return `Response ${error.status}${error.url ? ` at ${error.url}` : ""}`;
	if (error instanceof Error) return error.message;
	if (typeof error === "string") return error;
	const { message } = error ?? {};
	if (typeof message === "string" && message.length > 0) return message;
	try {
		return JSON.stringify(error)?.slice(0, MAX_SERIALIZED_LENGTH) ?? String(error);
	} catch {
		return String(error);
	}
}
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$25 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "SkyMate — your next chapter" },
			{
				name: "description",
				content: "Discover destinations, plan trips with AI, keep a private photo journal and travel with practical tools."
			},
			{
				property: "og:title",
				content: "SkyMate"
			},
			{
				property: "og:description",
				content: "Your plans, places and possibilities, beautifully organized."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "icon",
				href: "/favicon.svg",
				type: "image/svg+xml"
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$25.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(MotionConfig, {
			reducedMotion: "user",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeSync, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, { position: "top-center" })
			]
		})
	});
}
var $$splitComponentImporter$22 = () => import("./routes-CAb21fUG.mjs");
var Route$24 = createFileRoute("/")({
	head: () => ({ meta: [
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		},
		{ title: "Home — SkyMate" },
		{
			name: "description",
			content: "Your SkyMate dashboard: next trip, progress, memories and featured destinations."
		},
		{
			property: "og:title",
			content: "SkyMate — Home"
		},
		{
			property: "og:description",
			content: "Your next trip, travel progress and featured destinations at a glance."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$22, "component")
});
var $$splitComponentImporter$21 = () => import("./admin-DTWwVGBI.mjs");
var Route$23 = createFileRoute("/admin")({
	head: () => ({ meta: [
		{ title: "Moderation — SkyMate" },
		{
			name: "description",
			content: "Review community spot submissions."
		},
		{
			property: "og:title",
			content: "Moderation — SkyMate"
		},
		{
			property: "og:description",
			content: "Admin moderation queue."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$21, "component")
});
var $$splitComponentImporter$20 = () => import("./analytics-B6lHgw_r.mjs");
var Route$22 = createFileRoute("/analytics")({
	head: () => ({ meta: [
		{ title: "Travel analytics — SkyMate" },
		{
			name: "description",
			content: "Your travel activity by month, region and category, with earned achievements."
		},
		{
			property: "og:title",
			content: "SkyMate travel analytics"
		},
		{
			property: "og:description",
			content: "A personal view of your journeys and milestones."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$20, "component")
});
var $$splitComponentImporter$19 = () => import("./route-_jrL7PLF.mjs");
var Route$21 = createFileRoute("/assistant")({
	head: () => ({ meta: [
		{ title: "SkyMate AI — Travel assistant" },
		{
			name: "description",
			content: "Chat with SkyMate AI to check live prices, travel rules and routes."
		},
		{
			property: "og:title",
			content: "SkyMate AI — Travel assistant"
		},
		{
			property: "og:description",
			content: "A practical AI companion for every journey."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$19, "component")
});
var $$splitComponentImporter$18 = () => import("./backend-DLXsoSNd.mjs");
var Route$20 = createFileRoute("/backend")({
	head: () => ({ meta: [
		{ title: "SkyMate account — SkyMate" },
		{
			name: "description",
			content: "Your SkyMate mobile account: profile, trips, assistant conversations, security and admin tools."
		},
		{
			property: "og:title",
			content: "SkyMate account"
		},
		{
			property: "og:description",
			content: "Your SkyMate mobile account in the web app."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$18, "component")
});
var $$splitComponentImporter$17 = () => import("./community-Blg1j0u-.mjs");
var Route$19 = createFileRoute("/community")({
	head: () => ({ meta: [
		{ title: "Community spots — SkyMate" },
		{
			name: "description",
			content: "Places shared by travellers and approved by moderators."
		},
		{
			property: "og:title",
			content: "Community spots — SkyMate"
		},
		{
			property: "og:description",
			content: "Traveller-shared, moderator-approved places."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$17, "component")
});
var $$splitComponentImporter$16 = () => import("./conversation-CQR1gyUB.mjs");
var Route$18 = createFileRoute("/conversation")({
	head: () => ({ meta: [
		{ title: "Conversation translator — SkyMate" },
		{
			name: "description",
			content: "Two-way text translation with online AI, offline travel phrases, voice input and spoken output."
		},
		{
			property: "og:title",
			content: "SkyMate conversation translator"
		},
		{
			property: "og:description",
			content: "Two-way translation with online AI and offline phrases."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
var $$splitComponentImporter$15 = () => import("./food-CJcqIrHJ.mjs");
var Route$17 = createFileRoute("/food")({
	head: () => ({ meta: [
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		},
		{ title: "Food Explorer — SkyMate" },
		{
			name: "description",
			content: "Local dishes to try in Udaipur, Jaipur, Munnar, Cairo, Giza and Luxor."
		},
		{
			property: "og:title",
			content: "Food Explorer — SkyMate"
		},
		{
			property: "og:description",
			content: "Regional dishes, where to eat them and what they cost."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$15, "component")
});
var loadMcp$1 = () => import("./mcp-lli1Fhk-.mjs");
var Route$16 = createFileRoute("/mcp")({ server: { handlers: { ANY: createTanStackMcpHandler(loadMcp$1, {
	resourcePath: "/mcp",
	metadataPath: "/.well-known/oauth-protected-resource",
	trustForwardedHost: true,
	trustForwardedProto: true
}) } } });
var $$splitComponentImporter$14 = () => import("./my-places-DQMg8sEM.mjs");
var Route$15 = createFileRoute("/my-places")({
	head: () => ({ meta: [
		{ title: "Places I added — SkyMate" },
		{
			name: "description",
			content: "Browse and edit your personal travel discoveries, saved privately on this device."
		},
		{
			property: "og:title",
			content: "SkyMate personal places"
		},
		{
			property: "og:description",
			content: "Your own hidden gems, tips and map pins."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$14, "component")
});
var $$splitComponentImporter$13 = () => import("./notifications-CtGU5tQy.mjs");
var Route$14 = createFileRoute("/notifications")({
	head: () => ({ meta: [
		{ title: "Notifications — SkyMate" },
		{
			name: "description",
			content: "Trip countdowns, memory reminders and food to try."
		},
		{
			property: "og:title",
			content: "Notifications — SkyMate"
		},
		{
			property: "og:description",
			content: "Your in-app travel reminders."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
var $$splitComponentImporter$12 = () => import("./onboarding-CjwgXSFP.mjs");
var Route$13 = createFileRoute("/onboarding")({
	head: () => ({ meta: [
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		},
		{ title: "Welcome — SkyMate" },
		{
			name: "description",
			content: "Choose your travel country to start your next chapter with SkyMate."
		},
		{
			property: "og:title",
			content: "Welcome to SkyMate"
		},
		{
			property: "og:description",
			content: "Pick a country and start discovering."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./phrasebook-DLq3N_-7.mjs");
var Route$12 = createFileRoute("/phrasebook")({
	head: () => ({ meta: [
		{ title: "My phrasebook — SkyMate" },
		{
			name: "description",
			content: "Keep your own translated phrases for travel, work and study, privately on this device."
		},
		{
			property: "og:title",
			content: "SkyMate phrasebook"
		},
		{
			property: "og:description",
			content: "Your saved phrases, organized and ready for the journey."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./privacy-DruTwIM0.mjs");
var Route$11 = createFileRoute("/privacy")({
	head: () => ({ meta: [
		{ title: "Privacy — SkyMate" },
		{
			name: "description",
			content: "How SkyMate stores account details, travel plans, journal photos, community spots and assistant chats."
		},
		{
			property: "og:title",
			content: "Privacy — SkyMate"
		},
		{
			property: "og:description",
			content: "A plain-language guide to your SkyMate data."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./profile-DFHh6jZS.mjs");
var Route$10 = createFileRoute("/profile")({
	head: () => ({ meta: [
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		},
		{ title: "Profile & settings — SkyMate" },
		{
			name: "description",
			content: "Manage your name, country, theme and privacy preferences."
		},
		{
			property: "og:title",
			content: "Profile — SkyMate"
		},
		{
			property: "og:description",
			content: "Theme, country and privacy settings."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./reset-password-iWtwFJ-2.mjs");
var Route$9 = createFileRoute("/reset-password")({
	head: () => ({ meta: [
		{ title: "Set a new password — SkyMate" },
		{
			name: "description",
			content: "Choose a secure new password for your SkyMate account."
		},
		{
			property: "og:title",
			content: "Reset password — SkyMate"
		},
		{
			property: "og:description",
			content: "Choose a secure new password."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./seasons-C9JVExTy.mjs");
var Route$8 = createFileRoute("/seasons")({
	head: () => ({ meta: [
		{ title: "Best time to visit — SkyMate" },
		{
			name: "description",
			content: "Compare travel destinations by month using local seasonal guidance."
		},
		{
			property: "og:title",
			content: "SkyMate seasonal travel guide"
		},
		{
			property: "og:description",
			content: "Find a destination for your month of travel."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./states-7GzBqklH.mjs");
var Route$7 = createFileRoute("/states")({
	head: () => ({ meta: [
		{ title: "Browse by state & region — SkyMate" },
		{
			name: "description",
			content: "Country, state and city hierarchy of every guide."
		},
		{
			property: "og:title",
			content: "Browse by state — SkyMate"
		},
		{
			property: "og:description",
			content: "Explore destinations grouped by country and state."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./terms-CITO1yyv.mjs");
var Route$6 = createFileRoute("/terms")({
	head: () => ({ meta: [
		{ title: "Terms of use — SkyMate" },
		{
			name: "description",
			content: "The terms for using SkyMate guides, planning tools, accounts and community features."
		},
		{
			property: "og:title",
			content: "Terms of use — SkyMate"
		},
		{
			property: "og:description",
			content: "Clear rules for planning and sharing with SkyMate."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./tools-lHBYgQhb.mjs");
var Route$5 = createFileRoute("/tools")({
	head: () => ({ meta: [
		{ title: "Travel tools — SkyMate" },
		{
			name: "description",
			content: "Live weather, exchange rates, emergency numbers and booking links for your destination."
		},
		{
			property: "og:title",
			content: "Travel tools — SkyMate"
		},
		{
			property: "og:description",
			content: "Practical live tools for the road ahead."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./translator-CImS7-rG.mjs");
var Route$4 = createFileRoute("/translator")({
	head: () => ({ meta: [
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		},
		{ title: "Translator — SkyMate" },
		{
			name: "description",
			content: "Translate travel phrases between 100+ languages, with history and favorites."
		},
		{
			property: "og:title",
			content: "Translator — SkyMate"
		},
		{
			property: "og:description",
			content: "Travel phrase translator with voice, history and favorites."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./travels-BdrsKfMx.mjs");
var Route$3 = createFileRoute("/travels")({
	head: () => ({ meta: [
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		},
		{ title: "My Travels — SkyMate" },
		{
			name: "description",
			content: "Your visited places, travel timeline and photo journal, saved on your device."
		},
		{
			property: "og:title",
			content: "My Travels — SkyMate"
		},
		{
			property: "og:description",
			content: "Visited stats, timeline and a private photo journal."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var loadMcp = () => import("./mcp-lli1Fhk-.mjs");
var Route$2 = createFileRoute("/.well-known/oauth-protected-resource")({ server: { handlers: { ANY: createTanStackOAuthProtectedResourceMetadataHandler(loadMcp, {
	resourcePath: "/mcp",
	metadataPath: "/.well-known/oauth-protected-resource",
	trustForwardedHost: true,
	forwardedHostTrustedByPlatform: true,
	trustForwardedProto: true
}) } } });
var $$splitComponentImporter$1 = () => import("./assistant-BpiaBrLz.mjs");
var Route$1 = createFileRoute("/assistant/")({
	head: () => ({ meta: [
		{ title: "Ask SkyMate AI" },
		{
			name: "description",
			content: "Start a private travel conversation about routes, visas, prices, safety and local advice."
		},
		{
			property: "og:title",
			content: "Ask SkyMate AI"
		},
		{
			property: "og:description",
			content: "Start a new travel conversation with SkyMate AI."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./trips-CypTORqC.mjs");
var Route = createFileRoute("/trips/")({
	head: () => ({ meta: [
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		},
		{ title: "Trips — SkyMate" },
		{
			name: "description",
			content: "Your planned trips with day-by-day itineraries and per-person budgets."
		},
		{
			property: "og:title",
			content: "My trips — SkyMate"
		},
		{
			property: "og:description",
			content: "Plan trips with per-person budgets."
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var IndexRoute = Route$24.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$25
});
var AdminRoute = Route$23.update({
	id: "/admin",
	path: "/admin",
	getParentRoute: () => Route$25
});
var AnalyticsRoute = Route$22.update({
	id: "/analytics",
	path: "/analytics",
	getParentRoute: () => Route$25
});
var AssistantRouteRoute = Route$21.update({
	id: "/assistant",
	path: "/assistant",
	getParentRoute: () => Route$25
});
var AuthRoute = Route$31.update({
	id: "/auth",
	path: "/auth",
	getParentRoute: () => Route$25
});
var BackendRoute = Route$20.update({
	id: "/backend",
	path: "/backend",
	getParentRoute: () => Route$25
});
var BucketRoute = Route$32.update({
	id: "/bucket",
	path: "/bucket",
	getParentRoute: () => Route$25
});
var CommunityRoute = Route$19.update({
	id: "/community",
	path: "/community",
	getParentRoute: () => Route$25
});
var ConversationRoute = Route$18.update({
	id: "/conversation",
	path: "/conversation",
	getParentRoute: () => Route$25
});
var ExploreRoute = Route$33.update({
	id: "/explore",
	path: "/explore",
	getParentRoute: () => Route$25
});
var FoodRoute = Route$17.update({
	id: "/food",
	path: "/food",
	getParentRoute: () => Route$25
});
var MapRoute = Route$34.update({
	id: "/map",
	path: "/map",
	getParentRoute: () => Route$25
});
var McpRoute = Route$16.update({
	id: "/mcp",
	path: "/mcp",
	getParentRoute: () => Route$25
});
var MyPlacesRoute = Route$15.update({
	id: "/my-places",
	path: "/my-places",
	getParentRoute: () => Route$25
});
var NotificationsRoute = Route$14.update({
	id: "/notifications",
	path: "/notifications",
	getParentRoute: () => Route$25
});
var OnboardingRoute = Route$13.update({
	id: "/onboarding",
	path: "/onboarding",
	getParentRoute: () => Route$25
});
var PhrasebookRoute = Route$12.update({
	id: "/phrasebook",
	path: "/phrasebook",
	getParentRoute: () => Route$25
});
var PrivacyRoute = Route$11.update({
	id: "/privacy",
	path: "/privacy",
	getParentRoute: () => Route$25
});
var ProfileRoute = Route$10.update({
	id: "/profile",
	path: "/profile",
	getParentRoute: () => Route$25
});
var ResetPasswordRoute = Route$9.update({
	id: "/reset-password",
	path: "/reset-password",
	getParentRoute: () => Route$25
});
var SeasonsRoute = Route$8.update({
	id: "/seasons",
	path: "/seasons",
	getParentRoute: () => Route$25
});
var StatesRoute = Route$7.update({
	id: "/states",
	path: "/states",
	getParentRoute: () => Route$25
});
var TermsRoute = Route$6.update({
	id: "/terms",
	path: "/terms",
	getParentRoute: () => Route$25
});
var ToolsRoute = Route$5.update({
	id: "/tools",
	path: "/tools",
	getParentRoute: () => Route$25
});
var TranslatorRoute = Route$4.update({
	id: "/translator",
	path: "/translator",
	getParentRoute: () => Route$25
});
var TravelsRoute = Route$3.update({
	id: "/travels",
	path: "/travels",
	getParentRoute: () => Route$25
});
var Char91DotwellKnownChar93OauthProtectedResourceRoute = Route$2.update({
	id: "/.well-known/oauth-protected-resource",
	path: "/.well-known/oauth-protected-resource",
	getParentRoute: () => Route$25
});
var AssistantIndexRoute = Route$1.update({
	id: "/",
	path: "/",
	getParentRoute: () => AssistantRouteRoute
});
var AssistantThreadIdRoute = Route$30.update({
	id: "/$threadId",
	path: "/$threadId",
	getParentRoute: () => AssistantRouteRoute
});
var DestinationIdRoute = Route$27.update({
	id: "/destination/$id",
	path: "/destination/$id",
	getParentRoute: () => Route$25
});
var PlaceIdRoute = Route$28.update({
	id: "/place/$id",
	path: "/place/$id",
	getParentRoute: () => Route$25
});
var TripsIndexRoute = Route.update({
	id: "/trips/",
	path: "/trips/",
	getParentRoute: () => Route$25
});
var TripsIdRoute = Route$29.update({
	id: "/trips/$id",
	path: "/trips/$id",
	getParentRoute: () => Route$25
});
var TripsNewRoute = Route$35.update({
	id: "/trips/new",
	path: "/trips/new",
	getParentRoute: () => Route$25
});
var DotlovableOauthConsentRoute = Route$26.update({
	id: "/.lovable/oauth/consent",
	path: "/.lovable/oauth/consent",
	getParentRoute: () => Route$25
});
var AssistantRouteRouteChildren = {
	AssistantThreadIdRoute,
	AssistantIndexRoute
};
var rootRouteChildren = {
	IndexRoute,
	AssistantRouteRoute: AssistantRouteRoute._addFileChildren(AssistantRouteRouteChildren),
	AdminRoute,
	AnalyticsRoute,
	AuthRoute,
	BackendRoute,
	BucketRoute,
	CommunityRoute,
	ConversationRoute,
	ExploreRoute,
	FoodRoute,
	MapRoute,
	McpRoute,
	MyPlacesRoute,
	NotificationsRoute,
	OnboardingRoute,
	PhrasebookRoute,
	PrivacyRoute,
	ProfileRoute,
	ResetPasswordRoute,
	SeasonsRoute,
	StatesRoute,
	TermsRoute,
	ToolsRoute,
	TranslatorRoute,
	TravelsRoute,
	Char91DotwellKnownChar93OauthProtectedResourceRoute,
	DestinationIdRoute,
	PlaceIdRoute,
	TripsIdRoute,
	TripsNewRoute,
	TripsIndexRoute,
	DotlovableOauthConsentRoute
};
var routeTree = Route$25._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };
