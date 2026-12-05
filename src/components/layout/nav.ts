import { BarChart3, Bell, BookOpen, Bookmark, CalendarDays, Compass, Home, Languages, Layers, Map, MapPin, MessagesSquare, Plane, Sparkles, User, UserCircle, Users, UtensilsCrossed, Image, Wrench } from "lucide-react";
import type { Messages } from "../../i18n/en";

export const navItems: { to: string; key: keyof Messages["nav"]; icon: typeof Home }[] = [
  { to: "/", key: "home", icon: Home },
  { to: "/explore", key: "explore", icon: Compass },
  { to: "/bucket", key: "bucket", icon: Bookmark },
  { to: "/seasons", key: "seasons", icon: CalendarDays },
  { to: "/states", key: "regions", icon: Layers },
  { to: "/community", key: "community", icon: Users },
  { to: "/trips", key: "trips", icon: Plane },
  { to: "/map", key: "map", icon: Map },
  { to: "/travels", key: "travels", icon: Image },
  { to: "/my-places", key: "myPlaces", icon: MapPin },
  { to: "/analytics", key: "analytics", icon: BarChart3 },
  { to: "/assistant", key: "assistant", icon: Sparkles },
  { to: "/tools", key: "tools", icon: Wrench },
  { to: "/translator", key: "translator", icon: Languages },
  { to: "/phrasebook", key: "phrasebook", icon: BookOpen },
  { to: "/conversation", key: "conversation", icon: MessagesSquare },
  { to: "/food", key: "food", icon: UtensilsCrossed },
  { to: "/notifications", key: "notifications", icon: Bell },
  { to: "/profile", key: "profile", icon: User },
  { to: "/auth", key: "account", icon: UserCircle },
];


/** Items shown in the mobile bottom bar. */
export const bottomNavPaths = ["/", "/explore", "/trips", "/assistant", "/map"];

export const isActive = (pathname: string, to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));
