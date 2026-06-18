import { describe, expect, it } from 'vitest'
import { classifyDocument, requiresDraftWatermark } from './classification'

describe('document classification', () => {
  it('classifies government registration language as an official credential', () => {
    const classification = classifyDocument('New Jersey Motor Vehicle Commission PLATE NO VIN GOOD THRU')

    expect(classification).toBe('official-credential')
    expect(requiresDraftWatermark(classification)).toBe(true)
  })

  it('leaves ordinary forms unrestricted', () => {
    expect(classifyDocument('Client intake form Email Phone Notes')).toBe('ordinary-document')
  })
})
