import { normalizeRect } from '../domain/geometry'
import type { TextRegion } from '../domain/model'

export interface OcrWord {
  text: string
  confidence: number
  bbox: { x0: number; y0: number; x1: number; y1: number }
}

export interface PdfTextItem {
  str: string
  transform: number[]
  width: number
  height: number
}

export function ocrWordsToRegions(words: OcrWord[], width: number, height: number): TextRegion[] {
  return words
    .filter((word) => word.text.trim())
    .map((word, index) => ({
      id: `ocr-${index}`,
      text: word.text.trim(),
      confidence: Number((word.confidence / 100).toFixed(4)),
      rect: normalizeRect({
        x: word.bbox.x0,
        y: word.bbox.y0,
        width: word.bbox.x1 - word.bbox.x0,
        height: word.bbox.y1 - word.bbox.y0,
      }, width, height),
    }))
}

export function pdfTextItemsToRegions(items: PdfTextItem[], width: number, height: number): TextRegion[] {
  return items
    .filter((item) => item.str.trim() && item.transform.length >= 6)
    .map((item, index) => ({
      id: `pdf-${index}`,
      text: item.str.trim(),
      confidence: 1,
      rect: normalizeRect({
        x: item.transform[4],
        y: height - item.transform[5] - item.height,
        width: item.width,
        height: item.height,
      }, width, height),
    }))
}
