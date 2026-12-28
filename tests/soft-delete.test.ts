import { describe, expect, it } from 'vitest'
import { isDeleted, softDeletePayload } from '@/lib/server/soft-delete'

describe('soft delete payload', () => {
  it('marks a row as deleted with a timestamp', () => {
    const now = new Date('2026-12-17T12:00:00.000Z')
    expect(softDeletePayload(now)).toEqual({
      is_deleted: true,
      deleted_at: '2026-12-17T12:00:00.000Z',
    })
  })

  it('uses the current time by default', () => {
    const payload = softDeletePayload()
    expect(payload.is_deleted).toBe(true)
    expect(Number.isNaN(Date.parse(payload.deleted_at))).toBe(false)
  })
})

describe('isDeleted', () => {
  it('treats missing rows and flags as active', () => {
    expect(isDeleted(null)).toBe(false)
    expect(isDeleted({})).toBe(false)
    expect(isDeleted({ is_deleted: false })).toBe(false)
  })

  it('returns true for soft-deleted rows', () => {
    expect(isDeleted({ is_deleted: true })).toBe(true)
  })
})
