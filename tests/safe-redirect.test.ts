import { describe, expect, it } from 'vitest'
import { safeRedirectPath } from '@/lib/server/safe-redirect'

describe('safeRedirectPath', () => {
  it('keeps valid relative paths', () => {
    expect(safeRedirectPath('/dashboard')).toBe('/dashboard')
    expect(safeRedirectPath('/properties?type=house')).toBe('/properties?type=house')
  })

  it('rejects external and protocol-relative URLs', () => {
    expect(safeRedirectPath('https://evil.com')).toBe('/')
    expect(safeRedirectPath('//evil.com')).toBe('/')
    expect(safeRedirectPath('/\\evil.com')).toBe('/')
    expect(safeRedirectPath('@evil.com')).toBe('/')
  })

  it('uses the provided fallback for missing values', () => {
    expect(safeRedirectPath(null, '/dashboard')).toBe('/dashboard')
    expect(safeRedirectPath('', '/dashboard')).toBe('/dashboard')
  })
})
