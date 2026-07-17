// Leaf module (no imports) so both auth.ts and the admin guards can use it
// without a circular import.

/** Always an ADMIN, can't be demoted, and is the only one who may grant/revoke ADMIN. */
export const SUPER_ADMIN_EMAIL = "mickealkiyo@gmail.com";

export const isSuperAdmin = (email?: string | null) =>
  !!email && email.toLowerCase() === SUPER_ADMIN_EMAIL;

export const ROLES = ["CUSTOMER", "RIDER", "ADMIN"] as const;
export type RoleName = (typeof ROLES)[number];

export const ROLE_LABEL: Record<RoleName, string> = {
  CUSTOMER: "ลูกค้า",
  RIDER: "ไรเดอร์",
  ADMIN: "แอดมิน",
};
