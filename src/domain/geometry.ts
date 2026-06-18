export interface NormalizedRect {
  x: number
  y: number
  width: number
  height: number
}

export type PixelRect = NormalizedRect

const round = (value: number) => Number(value.toFixed(6))

export function normalizeRect(rect: PixelRect, pageWidth: number, pageHeight: number): NormalizedRect {
  return {
    x: round(rect.x / pageWidth),
    y: round(rect.y / pageHeight),
    width: round(rect.width / pageWidth),
    height: round(rect.height / pageHeight),
  }
}

export function denormalizeRect(rect: NormalizedRect, pageWidth: number, pageHeight: number): PixelRect {
  return {
    x: round(rect.x * pageWidth),
    y: round(rect.y * pageHeight),
    width: round(rect.width * pageWidth),
    height: round(rect.height * pageHeight),
  }
}

export function rotateRect(rect: NormalizedRect, rotation: 0 | 90 | 180 | 270): NormalizedRect {
  if (rotation === 90) {
    return {
      x: round(1 - rect.y - rect.height),
      y: rect.x,
      width: rect.height,
      height: rect.width,
    }
  }

  if (rotation === 180) {
    return {
      x: round(1 - rect.x - rect.width),
      y: round(1 - rect.y - rect.height),
      width: rect.width,
      height: rect.height,
    }
  }

  if (rotation === 270) {
    return {
      x: rect.y,
      y: round(1 - rect.x - rect.width),
      width: rect.height,
      height: rect.width,
    }
  }

  return { ...rect }
}
