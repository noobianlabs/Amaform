import { describe, expect, it } from 'vitest'
import { createSampleProject } from './sampleProject'

describe('sample project', () => {
  it('opens the supplied registration with editable review fields and credential safeguards', () => {
    const project = createSampleProject()

    expect(project.classification).toBe('official-credential')
    expect(project.pages[0].imageUrl).toBe('/sample-registration.jpeg')
    expect(project.fields.map((field) => field.name)).toEqual([
      'Plate number', 'Expiration', 'VIN', 'Owner block', 'Class / DL ref', 'Fee',
    ])
  })
})
