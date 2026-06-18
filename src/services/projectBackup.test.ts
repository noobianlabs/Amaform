import { describe, expect, it } from 'vitest'
import { exportProjectBackup, importProjectBackup } from './projectBackup'
import type { DocumentProject } from '../domain/model'

describe('project backups', () => {
  it('round-trips a versioned project manifest', () => {
    const project = {
      version: 1,
      id: 'project-1',
      name: 'Client intake',
      createdAt: '2026-06-17T12:00:00.000Z',
      updatedAt: '2026-06-17T12:00:00.000Z',
      sourceKind: 'image',
      sourceName: 'intake.png',
      classification: 'ordinary-document',
      pages: [],
      fields: [],
    } satisfies DocumentProject

    expect(importProjectBackup(exportProjectBackup(project))).toEqual(project)
  })

  it('rejects unsupported backup versions', () => {
    expect(() => importProjectBackup('{"version":2}')).toThrow('Unsupported Amaform project version')
  })
})
