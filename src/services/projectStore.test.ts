import 'fake-indexeddb/auto'
import { clear } from 'idb-keyval'
import { afterEach, describe, expect, it } from 'vitest'
import { loadProject, saveProject } from './projectStore'
import type { DocumentProject } from '../domain/model'

afterEach(() => clear())

describe('local project storage', () => {
  it('saves and restores the active project in IndexedDB', async () => {
    const project = {
      version: 1, id: 'local', name: 'Local project',
      createdAt: '2026-06-17T12:00:00.000Z', updatedAt: '2026-06-17T12:00:00.000Z',
      sourceKind: 'image', sourceName: 'local.png', classification: 'ordinary-document',
      pages: [], fields: [],
    } satisfies DocumentProject

    await saveProject(project)
    expect(await loadProject()).toEqual(project)
  })
})
