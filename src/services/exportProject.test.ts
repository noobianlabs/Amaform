import { PDFDocument } from 'pdf-lib'
import { describe, expect, it } from 'vitest'
import { exportProject } from './exportProject'
import type { DocumentProject } from '../domain/model'

const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='

function project(classification: DocumentProject['classification'] = 'ordinary-document'): DocumentProject {
  return {
    version: 1,
    id: 'fixture',
    name: 'Fixture',
    createdAt: '2026-06-17T12:00:00.000Z',
    updatedAt: '2026-06-17T12:00:00.000Z',
    sourceKind: 'image',
    sourceName: 'fixture.png',
    sourceDataUrl: png,
    classification,
    pages: [{
      id: 'page-1', width: 1000, height: 800, rotation: 0, imageUrl: png,
      extractionStatus: 'ready', extractionMethod: 'manual',
    }],
    fields: [{
      id: 'name', pageIndex: 0, name: 'Full name', type: 'text',
      rect: { x: 0.1, y: 0.2, width: 0.3, height: 0.08 },
      originalValue: 'Original', value: 'Ada Lovelace', confidence: 1,
      required: true, protected: false,
      style: { fontSize: 18, alignment: 'left', textColor: '#111827', backgroundColor: '#ffffff' },
    }],
  }
}

describe('PDF export', () => {
  it('creates a fillable PDF with named fields at the requested value', async () => {
    const bytes = await exportProject(project(), { mode: 'fillable', watermarkOfficialDocument: true })
    const pdf = await PDFDocument.load(bytes)

    expect(pdf.getPageCount()).toBe(1)
    const field = pdf.getForm().getTextField('Full name')
    expect(field.getText()).toBe('Ada Lovelace')
    expect(field.isRequired()).toBe(true)
  })

  it('marks official-document exports as drafts', async () => {
    const bytes = await exportProject(project('official-credential'), { mode: 'fillable', watermarkOfficialDocument: true })
    const pdf = await PDFDocument.load(bytes)

    expect(pdf.getSubject()).toContain('DRAFT / NOT VALID')
  })
})
