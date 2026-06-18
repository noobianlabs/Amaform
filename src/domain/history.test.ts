import { describe, expect, it } from 'vitest'
import { createHistory, historyReducer } from './history'
import type { FieldDefinition } from './model'

const field: FieldDefinition = {
  id: 'plate',
  pageIndex: 0,
  name: 'Plate number',
  type: 'text',
  rect: { x: 0.31, y: 0.48, width: 0.18, height: 0.04 },
  originalValue: 'P71WBC',
  value: 'P71WBC',
  confidence: 0.96,
  required: false,
  protected: false,
  style: { fontSize: 22, alignment: 'left', textColor: '#111827', backgroundColor: '#f6f1df' },
}

describe('editor history', () => {
  it('undoes and redoes field edits without mutating prior states', () => {
    let history = createHistory([field])
    history = historyReducer(history, { type: 'update', id: 'plate', patch: { value: 'NEW123' } })
    expect(history.present[0].value).toBe('NEW123')

    history = historyReducer(history, { type: 'undo' })
    expect(history.present[0].value).toBe('P71WBC')

    history = historyReducer(history, { type: 'redo' })
    expect(history.present[0].value).toBe('NEW123')
  })

  it('adds and removes fields through reversible actions', () => {
    let history = createHistory([field])
    const added = { ...field, id: 'expiration', name: 'Expiration' }
    history = historyReducer(history, { type: 'add', field: added })
    expect(history.present.map((item) => item.id)).toEqual(['plate', 'expiration'])

    history = historyReducer(history, { type: 'remove', id: 'plate' })
    expect(history.present.map((item) => item.id)).toEqual(['expiration'])

    history = historyReducer(history, { type: 'undo' })
    expect(history.present.map((item) => item.id)).toEqual(['plate', 'expiration'])
  })
})
