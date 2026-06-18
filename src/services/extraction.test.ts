import { describe, expect, it } from 'vitest'
import { ocrWordsToRegions, pdfTextItemsToRegions } from './extraction'

describe('extraction coordinate mapping', () => {
  it('normalizes OCR word boxes against source pixels', () => {
    const regions = ocrWordsToRegions([
      { text: 'Invoice', confidence: 92, bbox: { x0: 100, y0: 50, x1: 300, y1: 90 } },
    ], 1000, 800)

    expect(regions[0]).toMatchObject({
      text: 'Invoice',
      confidence: 0.92,
      rect: { x: 0.1, y: 0.0625, width: 0.2, height: 0.05 },
    })
  })

  it('converts bottom-origin PDF text coordinates to top-origin rectangles', () => {
    const regions = pdfTextItemsToRegions([
      { str: 'Total', transform: [1, 0, 0, 12, 72, 700], width: 40, height: 12 },
    ], 612, 792)

    expect(regions[0].rect).toEqual({
      x: 0.117647,
      y: 0.10101,
      width: 0.065359,
      height: 0.015152,
    })
  })
})
