import { CircleHelp, Lock, PanelsTopLeft, User, type LucideIcon } from "lucide-react";
import { paths } from "@/features/price-intelligence/lib/paths";

/** Mock signed-in user (no longer used by the services). The real one comes from `getCurrentUser()`. */
export interface CurrentUser {
  id: string;
  name: string;
  initials: string;
  roleLabel: string;
  /** Profile photo, when the user uploaded one. */
  avatarUrl?: string;
}

export const CURRENT_USER: CurrentUser = { id: "0", name: "John Doe", initials: "JD", roleLabel: "Customer" };

export interface AccountMenuItem {
  id: string;
  label: string;
  /** Route in the new UI, when the screen exists here. */
  to?: string;
  /** Route in the existing user panel (used when there is no `to`). */
  oldPath: string;
  icon: LucideIcon;
  /** Optional second line under the label. */
  description?: string;
}

/** Same rows, order, icons and wording as the old panel's account popover (client/.../data/navigation.ts). */
export const ACCOUNT_MENU: AccountMenuItem[] = [
  { id: "help", label: "Help Center", oldPath: "/dashboard/helpcenter", icon: CircleHelp },
  { id: "password", label: "Change Password", to: paths.changePassword, oldPath: "/dashboard/change-password", icon: Lock },
  { id: "profile", label: "Profile", to: paths.profile, oldPath: "/dashboard/profile", icon: User, description: "View your profile" },
  { id: "subscription", label: "Manage Subscription", to: paths.manageSubscription, oldPath: "/dashboard/managesubscription", icon: PanelsTopLeft, description: "Request for products" },
];
