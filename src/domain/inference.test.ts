import { describe, expect, it } from 'vitest'
import { inferFields } from './inference'
import type { TextRegion } from './model'

const region = (text: string, x: number, y: number, width: number): TextRegion => ({
  id: `${text}-${x}`,
  text,
  confidence: 0.94,
  rect: { x, y, width, height: 0.035 },
})

describe('field inference', () => {
  it('pairs recognizable labels with values on the same line', () => {
    const fields = inferFields([
      region('PLATE NO:', 0.14, 0.48, 0.14),
      region('P71WBC', 0.31, 0.48, 0.17),
      region('GOOD THRU:', 0.53, 0.48, 0.16),
      region('12/2026', 0.71, 0.48, 0.14),
    ], 0)

    expect(fields).toHaveLength(2)
    expect(fields[0]).toMatchObject({ name: 'Plate number', type: 'text', originalValue: 'P71WBC' })
    expect(fields[1]).toMatchObject({ name: 'Expiration', type: 'date', originalValue: '12/2026' })
  })

  it('returns no field for protected barcode content', () => {
    const fields = inferFields([
      region('BARCODE', 0.16, 0.4, 0.12),
      region('KGME202543606666', 0.53, 0.75, 0.3),
    ], 0)

    expect(fields).toEqual([])
  })
})
