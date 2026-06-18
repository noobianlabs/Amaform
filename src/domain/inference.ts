import type { FieldDefinition, FieldType, TextRegion } from './model'

const LABELS: Array<{ match: RegExp; name: string; type: FieldType }> = [
  { match: /PLATE\s*(NO|NUMBER)/i, name: 'Plate number', type: 'text' },
  { match: /(GOOD\s*THRU|EXPIR)/i, name: 'Expiration', type: 'date' },
  { match: /^VIN\b/i, name: 'VIN', type: 'text' },
  { match: /^FEE\b/i, name: 'Fee', type: 'number' },
  { match: /^(NAME|OWNER)\b/i, name: 'Name', type: 'text' },
  { match: /^ADDRESS\b/i, name: 'Address', type: 'multiline' },
]

const protectedText = /(BARCODE|QR\s*CODE|SIGNATURE|HOLOGRAM|SECURITY)/i

function defaultStyle(): FieldDefinition['style'] {
  return {
    fontSize: 20,
    alignment: 'left',
    textColor: '#111827',
    backgroundColor: '#f7f3e5',
  }
}

export function inferFields(regions: TextRegion[], pageIndex: number): FieldDefinition[] {
  const sorted = [...regions].sort((a, b) => a.rect.y - b.rect.y || a.rect.x - b.rect.x)

  return sorted.flatMap((label, index) => {
    const definition = LABELS.find((candidate) => candidate.match.test(label.text))
    if (!definition || protectedText.test(label.text)) return []

    const value = sorted.slice(index + 1).find((candidate) => {
      const sameLine = Math.abs(candidate.rect.y - label.rect.y) <= Math.max(label.rect.height, candidate.rect.height)
      return sameLine && candidate.rect.x >= label.rect.x + label.rect.width - 0.01 && !protectedText.test(candidate.text)
    })
    if (!value) return []

    return [{
      id: `${pageIndex}-${definition.name.toLowerCase().replaceAll(' ', '-')}-${index}`,
      pageIndex,
      name: definition.name,
      type: definition.type,
      rect: value.rect,
      originalValue: value.text.trim(),
      value: value.text.trim(),
      confidence: Math.min(label.confidence, value.confidence),
      required: false,
      protected: false,
      style: defaultStyle(),
    } satisfies FieldDefinition]
  })
}
