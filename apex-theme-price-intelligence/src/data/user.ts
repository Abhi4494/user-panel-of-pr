import { CircleHelp, Lock, PanelsTopLeft, User, type LucideIcon } from "lucide-react";

/** Mock signed-in user. Replace with the current-user API when it is wired. */
export const CURRENT_USER = { name: "John Doe", initials: "JD", roleLabel: "Enterprise" };

export interface AccountMenuItem {
  id: string;
  label: string;
  /** Route in the existing user panel: these account screens are not part of the new UI yet. */
  oldPath: string;
  icon: LucideIcon;
  /** Optional second line under the label. */
  description?: string;
}

/** Same rows, order, icons and wording as the old panel's account popover (client/.../data/navigation.ts). */
export const ACCOUNT_MENU: AccountMenuItem[] = [
  { id: "help", label: "Help Center", oldPath: "/dashboard/helpcenter", icon: CircleHelp },
  { id: "password", label: "Change Password", oldPath: "/dashboard/change-password", icon: Lock },
  { id: "profile", label: "Profile", oldPath: "/dashboard/profile", icon: User, description: "View your profile" },
  { id: "subscription", label: "Manage Subscription", oldPath: "/dashboard/managesubscription", icon: PanelsTopLeft, description: "Request for products" },
];
