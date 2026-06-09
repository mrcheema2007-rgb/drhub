export const ROLES = [
  "patient",
  "doctor",
  "assistant",
  "admin",
  "super_admin"
] as const;

export type Role = (typeof ROLES)[number];

export function isRole(value: string): value is Role {
  return ROLES.includes(value as Role);
}
