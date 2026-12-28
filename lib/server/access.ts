export interface Viewer {
  id: string
  role?: string | null
}

export function isAdminRole(role?: string | null): boolean {
  return role === 'admin'
}

/**
 * Sellers can manage only their own property; admins can manage any property.
 */
export function canManageProperty(viewer: Viewer, sellerId: string): boolean {
  return isAdminRole(viewer.role) || viewer.id === sellerId
}

/**
 * Only admins can manage another user's account.
 */
export function canManageSeller(viewer: Viewer, targetUserId: string): boolean {
  return isAdminRole(viewer.role) || viewer.id === targetUserId
}
