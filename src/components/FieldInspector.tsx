import { Trash2 } from 'lucide-react'
import type { FieldDefinition, FieldType } from '../domain/model'

interface FieldInspectorProps {
  field: FieldDefinition | undefined
  onPatch: (patch: Partial<FieldDefinition>) => void
  onDelete: () => void
}

export function FieldInspector({ field, onPatch, onDelete }: FieldInspectorProps) {
  if (!field) {
    return (
      <aside className="inspector empty-inspector">
        <div className="empty-icon">T</div>
        <strong>Select a field</strong>
        <p>Choose a field on the page or in the field list to edit its content and appearance.</p>
      </aside>
    )
  }

  return (
    <aside className="inspector">
      <div className="panel-heading">
        <div>
          <span className="section-label">Selected field</span>
          <h2>{field.name}</h2>
        </div>
        <button className="icon-button danger" type="button" onClick={onDelete} title="Delete field" aria-label="Delete field">
          <Trash2 size={16} />
        </button>
      </div>

      <div className="form-grid">
        <label className="control-label">
          Field name
          <input value={field.name} onChange={(event) => onPatch({ name: event.target.value })} />
        </label>

        <label className="control-label">
          Field type
          <select value={field.type} onChange={(event) => onPatch({ type: event.target.value as FieldType })}>
            <option value="text">Text</option>
            <option value="multiline">Multiline text</option>
            <option value="date">Date</option>
            <option value="number">Number</option>
            <option value="checkbox">Checkbox</option>
            <option value="signature">Signature placeholder</option>
          </select>
        </label>

        <label className="control-label full-width">
          Field value
          {field.type === 'multiline'
            ? <textarea rows={4} value={field.value} onChange={(event) => onPatch({ value: event.target.value })} />
            : <input value={field.value} onChange={(event) => onPatch({ value: event.target.value })} />}
        </label>

        <label className="control-label">
          Font size
          <input type="number" min="6" max="72" value={field.style.fontSize} onChange={(event) => onPatch({ style: { ...field.style, fontSize: Number(event.target.value) } })} />
        </label>

        <label className="control-label">
          Alignment
          <select value={field.style.alignment} onChange={(event) => onPatch({ style: { ...field.style, alignment: event.target.value as FieldDefinition['style']['alignment'] } })}>
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </select>
        </label>

        <label className="control-label color-control">
          Text color
          <span><input type="color" value={field.style.textColor} onChange={(event) => onPatch({ style: { ...field.style, textColor: event.target.value } })} />{field.style.textColor}</span>
        </label>

        <label className="control-label color-control">
          Mask color
          <span><input type="color" value={field.style.backgroundColor} onChange={(event) => onPatch({ style: { ...field.style, backgroundColor: event.target.value } })} />{field.style.backgroundColor}</span>
        </label>
      </div>

      <label className="toggle-row">
        <span><strong>Required field</strong><small>Mark this field as required in the PDF.</small></span>
        <input type="checkbox" checked={field.required} onChange={(event) => onPatch({ required: event.target.checked })} />
      </label>

      <div className="confidence-note">
        <span>{Math.round(field.confidence * 100)}% confidence</span>
        <p>Original value: {field.originalValue || 'Manually created field'}</p>
      </div>
    </aside>
  )
}
