import { FileText, Plus, Search } from 'lucide-react'
import type { DocumentClassification, DocumentProject, FieldDefinition } from '../domain/model'

interface FieldListProps {
  project: DocumentProject
  fields: FieldDefinition[]
  selectedId: string | undefined
  search: string
  onSearch: (value: string) => void
  onSelect: (id: string) => void
  onAdd: () => void
  onClassification: (classification: DocumentClassification) => void
}

export function FieldList({ project, fields, selectedId, search, onSearch, onSelect, onAdd, onClassification }: FieldListProps) {
  const visibleFields = fields.filter((field) => field.name.toLowerCase().includes(search.toLowerCase()) || field.value.toLowerCase().includes(search.toLowerCase()))
  return (
    <aside className="sidebar">
      <div className="document-summary">
        <div className="document-icon"><FileText size={18} /></div>
        <div><strong>{project.name}</strong><span>{project.pages.length} page{project.pages.length === 1 ? '' : 's'} · Saved locally</span></div>
      </div>

      <label className="document-type">
        Document type
        <select value={project.classification} onChange={(event) => onClassification(event.target.value as DocumentClassification)}>
          <option value="ordinary-document">Ordinary document</option>
          <option value="official-credential">Official credential</option>
        </select>
      </label>

      <div className="sidebar-section-heading">
        <div><span className="section-label">Detected fields</span><strong>{fields.length} fields</strong></div>
        <button className="icon-button" type="button" onClick={onAdd} title="Add field" aria-label="Add field"><Plus size={17} /></button>
      </div>

      <label className="search-box">
        <Search size={15} />
        <input aria-label="Search fields" value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search fields" />
      </label>

      <div className="field-list">
        {visibleFields.map((field) => (
          <button key={field.id} type="button" className={`field-list-item ${selectedId === field.id ? 'selected' : ''}`} onClick={() => onSelect(field.id)}>
            <span><strong>{field.name}</strong><small>{field.value || 'Empty field'}</small></span>
            <em className={field.confidence < 0.8 ? 'low' : ''}>{Math.round(field.confidence * 100)}%</em>
          </button>
        ))}
        {!visibleFields.length && <div className="empty-list">No fields match your search.</div>}
      </div>
    </aside>
  )
}
