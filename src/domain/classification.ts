import type { DocumentClassification } from './model'

const officialSignals = [
  /MOTOR\s+VEHICLE\s+COMMISSION/i,
  /DRIVER'?S?\s+LICENSE/i,
  /PASSPORT/i,
  /IDENTIFICATION\s+CARD/i,
  /PLATE\s+NO.*\bVIN\b/is,
]

export function classifyDocument(text: string): DocumentClassification {
  return officialSignals.some((signal) => signal.test(text))
    ? 'official-credential'
    : 'ordinary-document'
}

export function requiresDraftWatermark(classification: DocumentClassification): boolean {
  return classification === 'official-credential'
}
