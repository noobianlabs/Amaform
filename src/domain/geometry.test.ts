import { describe, expect, it } from 'vitest'
import { denormalizeRect, normalizeRect, rotateRect } from './geometry'

describe('document geometry', () => {
  it('round-trips page rectangles through normalized coordinates', () => {
    const normalized = normalizeRect({ x: 120, y: 80, width: 300, height: 40 }, 1000, 800)

    expect(normalized).toEqual({ x: 0.12, y: 0.1, width: 0.3, height: 0.05 })
    expect(denormalizeRect(normalized, 1000, 800)).toEqual({ x: 120, y: 80, width: 300, height: 40 })
  })

  it('rotates a normalized rectangle clockwise without losing its size', () => {
    expect(rotateRect({ x: 0.1, y: 0.2, width: 0.3, height: 0.1 }, 90)).toEqual({
      x: 0.7,
      y: 0.1,
      width: 0.1,
      height: 0.3,
    })
  })
})
