/**
 * Shared payload for soft deletes.
 * Never hard-delete rows: mark them with is_deleted + deleted_at.
 */
export interface SoftDeletePayload {
  is_deleted: true
  deleted_at: string
}

export function softDeletePayload(now: Date = new Date()): SoftDeletePayload {
  return {
    is_deleted: true,
    deleted_at: now.toISOString(),
  }
}

export function isDeleted(row: { is_deleted?: boolean | null } | null | undefined): boolean {
  return Boolean(row?.is_deleted)
}
