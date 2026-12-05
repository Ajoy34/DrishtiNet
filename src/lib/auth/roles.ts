/** User roles. The source of truth is the `role` custom claim on the Firebase Auth user. */
export const roles = ["user", "shop_owner", "admin"] as const;
export type Role = (typeof roles)[number];

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (roles as readonly string[]).includes(value);
}
