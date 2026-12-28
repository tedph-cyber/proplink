import { describe, expect, it } from 'vitest'
import { canManageProperty, canManageSeller, isAdminRole } from '@/lib/server/access'

describe('access control', () => {
  it('recognises admins only', () => {
    expect(isAdminRole('admin')).toBe(true)
    expect(isAdminRole('seller')).toBe(false)
    expect(isAdminRole(null)).toBe(false)
  })

  it('lets a seller manage their own property only', () => {
    const seller = { id: 'seller-1', role: 'seller' }
    expect(canManageProperty(seller, 'seller-1')).toBe(true)
    expect(canManageProperty(seller, 'seller-2')).toBe(false)
  })

  it('lets an admin manage any property', () => {
    expect(canManageProperty({ id: 'admin-1', role: 'admin' }, 'seller-2')).toBe(true)
  })

  it('does not let a non-admin manage another user', () => {
    const seller = { id: 'seller-1', role: 'seller' }
    expect(canManageSeller(seller, 'seller-1')).toBe(true)
    expect(canManageSeller(seller, 'seller-2')).toBe(false)
    expect(canManageSeller({ id: 'admin-1', role: 'admin' }, 'seller-2')).toBe(true)
  })
})
