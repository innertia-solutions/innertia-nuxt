import { describe, it, expect } from 'vitest'
import { isFeatureOn, filterByFeature } from '../feature-flags'

describe('isFeatureOn', () => {
  it('is true only for an explicit true', () => {
    expect(isFeatureOn({ tests: true }, 'tests')).toBe(true)
    expect(isFeatureOn({ tests: false }, 'tests')).toBe(false)
    expect(isFeatureOn({}, 'tests')).toBe(false)
    expect(isFeatureOn(null, 'tests')).toBe(false)
    expect(isFeatureOn(undefined, 'tests')).toBe(false)
  })
})

describe('filterByFeature', () => {
  const items = [
    { label: 'A', route: '/a' },
    { label: 'Pruebas', route: '/tests', feature: 'tests' },
  ]

  it('keeps items without feature and drops those whose flag is off', () => {
    expect(filterByFeature(items, {})).toEqual([items[0]])
    expect(filterByFeature(items, { tests: true })).toEqual(items)
  })
})
