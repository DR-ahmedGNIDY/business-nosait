import {
  LayoutDashboard,
  Users,
  FolderKanban,
  RefreshCw,
  Receipt,
  ArrowDownToLine,
  FileSignature,
  BarChart3,
  Bell,
  Activity,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  key: string;
  href: string;
  icon: LucideIcon;
  group: string;
}

export const NAV: NavItem[] = [
  { key: "dashboard", href: "/dashboard", icon: LayoutDashboard, group: "Overview" },
  { key: "clients", href: "/clients", icon: Users, group: "Manage" },
  { key: "projects", href: "/projects", icon: FolderKanban, group: "Manage" },
  { key: "subscriptions", href: "/subscriptions", icon: RefreshCw, group: "Manage" },
  { key: "contracts", href: "/contracts", icon: FileSignature, group: "Manage" },
  { key: "expenses", href: "/expenses", icon: Receipt, group: "Finance" },
  { key: "transactions", href: "/transactions", icon: ArrowDownToLine, group: "Finance" },
  { key: "reports", href: "/reports", icon: BarChart3, group: "Finance" },
  { key: "notifications", href: "/notifications", icon: Bell, group: "System" },
  { key: "activity", href: "/activity", icon: Activity, group: "System" },
  { key: "settings", href: "/settings", icon: Settings, group: "System" },
];

export const NAV_GROUPS = ["Overview", "Manage", "Finance", "System"];

/**
 * The four destinations that get a slot in the mobile bottom tab bar. A fifth
 * "More" tab is appended by the tab bar itself and opens a sheet holding
 * everything in `SECONDARY_NAV`.
 *
 * Keep this at four — five items plus "More" is where labels start truncating
 * on a 360px screen.
 */
export const PRIMARY_NAV_KEYS = ["dashboard", "clients", "projects", "subscriptions"] as const;

export const PRIMARY_NAV: NavItem[] = PRIMARY_NAV_KEYS.map(
  (key) => NAV.find((n) => n.key === key)!
);

/** Everything that did not fit in the tab bar, in sidebar order. */
export const SECONDARY_NAV: NavItem[] = NAV.filter(
  (n) => !PRIMARY_NAV_KEYS.includes(n.key as (typeof PRIMARY_NAV_KEYS)[number])
);
