import type { FieldDefinition } from './model'

export interface FieldHistory {
  past: FieldDefinition[][]
  present: FieldDefinition[]
  future: FieldDefinition[][]
}

export type HistoryAction =
  | { type: 'update'; id: string; patch: Partial<FieldDefinition> }
  | { type: 'add'; field: FieldDefinition }
  | { type: 'remove'; id: string }
  | { type: 'undo' }
  | { type: 'redo' }

const clone = (fields: FieldDefinition[]) => fields.map((field) => ({
  ...field,
  rect: { ...field.rect },
  style: { ...field.style },
}))

export function createHistory(fields: FieldDefinition[]): FieldHistory {
  return { past: [], present: clone(fields), future: [] }
}

export function historyReducer(history: FieldHistory, action: HistoryAction): FieldHistory {
  if (action.type === 'undo') {
    const previous = history.past.at(-1)
    if (!previous) return history
    return {
      past: history.past.slice(0, -1),
      present: clone(previous),
      future: [clone(history.present), ...history.future],
    }
  }

  if (action.type === 'redo') {
    const next = history.future[0]
    if (!next) return history
    return {
      past: [...history.past, clone(history.present)],
      present: clone(next),
      future: history.future.slice(1),
    }
  }

  const next = action.type === 'add'
    ? [...history.present, clone([action.field])[0]]
    : action.type === 'remove'
      ? history.present.filter((field) => field.id !== action.id)
      : history.present.map((field) => field.id === action.id
        ? { ...field, ...action.patch, rect: action.patch.rect ? { ...action.patch.rect } : field.rect, style: action.patch.style ? { ...action.patch.style } : field.style }
        : field)

  return {
    past: [...history.past, clone(history.present)],
    present: next,
    future: [],
  }
}
