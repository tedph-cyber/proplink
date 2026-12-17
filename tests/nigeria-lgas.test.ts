import { describe, expect, it } from 'vitest'
import { NIGERIAN_STATES } from '@/lib/constants'
import { STATE_LGA_MAPPING } from '@/lib/nigeria-lgas'

describe('Nigerian states and LGAs', () => {
  it('covers every state in NIGERIAN_STATES exactly once', () => {
    expect(Object.keys(STATE_LGA_MAPPING).sort()).toEqual([...NIGERIAN_STATES].sort())
  })

  it('uses the app state names, not dataset aliases', () => {
    expect(STATE_LGA_MAPPING).toHaveProperty('FCT')
    expect(STATE_LGA_MAPPING).toHaveProperty('Nasarawa')
    expect(STATE_LGA_MAPPING).not.toHaveProperty('Federal Capital Territory')
    expect(STATE_LGA_MAPPING).not.toHaveProperty('Nassarawa')
  })

  it('has a plausible number of LGAs per state with no duplicates', () => {
    for (const state of NIGERIAN_STATES) {
      const lgas = STATE_LGA_MAPPING[state]
      expect(lgas.length, state).toBeGreaterThanOrEqual(6)
      expect(new Set(lgas).size, state).toBe(lgas.length)
    }
  })

  it('totals close to the official 774 LGAs', () => {
    const total = Object.values(STATE_LGA_MAPPING).reduce((sum, lgas) => sum + lgas.length, 0)
    expect(total).toBeGreaterThanOrEqual(760)
    expect(total).toBeLessThanOrEqual(780)
  })
})
