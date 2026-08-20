export const PERMISSIONS = {
  CUSTOMER: ["order:create", "order:read:own", "menu:read"],
  KITCHEN: ["order:read", "order:update:status", "menu:read"],
  ADMIN: ["*"],
} as const

export function hasPermission(role: string, permission: string): boolean {
  const rolePerms = PERMISSIONS[role as keyof typeof PERMISSIONS]
  if (!rolePerms) return false
  const perms = rolePerms as readonly string[]
  return perms.includes("*") || perms.includes(permission)
}

export function canAccess(role: string, ...permissions: string[]): boolean {
  return permissions.some((p) => hasPermission(role, p))
}
