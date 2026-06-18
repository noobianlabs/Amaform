import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, Download, FileJson, FolderOpen, MousePointer2, Redo2, RotateCw, Save, ShieldAlert, Type, Undo2, ZoomIn, ZoomOut } from 'lucide-react'
import { createSampleProject } from './data/sampleProject'
import { rotateRect } from './domain/geometry'
import { createHistory, historyReducer, type FieldHistory } from './domain/history'
import type { DocumentClassification, DocumentProject, FieldDefinition } from './domain/model'
import { DocumentCanvas } from './components/DocumentCanvas'
import { FieldInspector } from './components/FieldInspector'
import { FieldList } from './components/FieldList'
import { exportProject } from './services/exportProject'
import { exportProjectBackup, importProjectBackup } from './services/projectBackup'
import { loadProject, saveProject } from './services/projectStore'
import './styles.css'

function download(bytes: BlobPart, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([bytes], { type }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  anchor.click()
  URL.revokeObjectURL(url)
}

export default function App() {
  const sample = useMemo(createSampleProject, [])
  const [project, setProject] = useState<DocumentProject>(sample)
  const [history, setHistory] = useState<FieldHistory>(() => createHistory(sample.fields))
  const [selectedId, setSelectedId] = useState<string | undefined>(sample.fields[0]?.id)
  const [pageIndex, setPageIndex] = useState(0)
  const [zoom, setZoom] = useState(0.9)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('Ready · saved locally')
  const [progress, setProgress] = useState<number>()
  const [warning, setWarning] = useState<string>()
  const [exportOpen, setExportOpen] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const projectInput = useRef<HTMLInputElement>(null)
  const resetFields = useRef(sample.fields)

  useEffect(() => {
    loadProject().then((saved) => {
      if (!saved) return
      setProject(saved)
      setHistory(createHistory(saved.fields))
      resetFields.current = saved.fields
      setSelectedId(saved.fields[0]?.id)
    }).catch(() => setWarning('The last local project could not be restored.'))
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = { ...project, fields: history.present, updatedAt: new Date().toISOString() }
      saveProject(next).then(() => setStatus('Saved locally')).catch(() => setStatus('Local save unavailable'))
    }, 350)
    return () => window.clearTimeout(timer)
  }, [history.present, project])

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!history.past.length) return
      event.preventDefault()
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [history.past.length])

  const selected = history.present.find((field) => field.id === selectedId)
  const page = project.pages[pageIndex]
  const pageFields = history.present.filter((field) => field.pageIndex === pageIndex)

  const updateSelected = (patch: Partial<FieldDefinition>) => {
    if (!selectedId) return
    setHistory((current) => historyReducer(current, { type: 'update', id: selectedId, patch }))
  }

  const addField = () => {
    const newField: FieldDefinition = {
      id: `field-${crypto.randomUUID()}`, pageIndex, name: 'New field', type: 'text',
      rect: { x: 0.36, y: 0.42, width: 0.24, height: 0.055 }, originalValue: '', value: '',
      confidence: 1, required: false, protected: false,
      style: { fontSize: 18, alignment: 'left', textColor: '#111827', backgroundColor: '#ffffff' },
    }
    setHistory((current) => historyReducer(current, { type: 'add', field: newField }))
    setSelectedId(newField.id)
  }

  const deleteSelected = () => {
    if (!selectedId) return
    setHistory((current) => historyReducer(current, { type: 'remove', id: selectedId }))
    setSelectedId(undefined)
  }

  const importFile = async (file: File | undefined) => {
    if (!file) return
    setWarning(undefined)
    setProgress(0)
    setStatus('Processing locally')
    try {
      const { loadDocument } = await import('./services/documentLoader')
      const result = await loadDocument(file, (value, message) => {
        setProgress(value)
        setStatus(message)
      })
      setProject(result.project)
      setHistory(createHistory(result.project.fields))
      resetFields.current = result.project.fields
      setSelectedId(result.project.fields[0]?.id)
      setPageIndex(0)
      setWarning(result.warnings.join(' '))
      setStatus('Review detected fields')
    } catch (error) {
      setWarning(error instanceof Error ? error.message : 'The document could not be opened')
      setStatus('Import failed')
    } finally {
      setProgress(undefined)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  const performExport = async (mode: 'fillable' | 'flattened') => {
    setExportOpen(false)
    setStatus('Building PDF locally')
    try {
      const bytes = await exportProject({ ...project, fields: history.present }, { mode, watermarkOfficialDocument: true })
      download(bytes as BlobPart, `${project.name}-${mode}.pdf`, 'application/pdf')
      setStatus(`${mode === 'fillable' ? 'Fillable' : 'Flattened'} PDF exported`)
    } catch (error) {
      setWarning(error instanceof Error ? error.message : 'The PDF could not be exported')
      setStatus('Export failed')
    }
  }

  const rotatePage = () => {
    const current = project.pages[pageIndex]
    const rotation = ((current.rotation + 90) % 360) as 0 | 90 | 180 | 270
    setProject((value) => ({ ...value, pages: value.pages.map((candidate, index) => index === pageIndex ? { ...candidate, rotation } : candidate) }))
    pageFields.forEach((field) => setHistory((value) => historyReducer(value, { type: 'update', id: field.id, patch: { rect: rotateRect(field.rect, 90) } })))
  }

  const classification = (value: DocumentClassification) => setProject((current) => ({ ...current, classification: value }))

  return (
    <main className="app-shell">
      <div className="mobile-gate"><div className="brand-mark">A</div><h1>Amaform</h1><p>Open Amaform on a larger screen to edit document fields. Your files stay on this device.</p><button className="primary-button" onClick={() => fileInput.current?.click()}><FolderOpen size={16} />Choose document</button></div>
      <header className="topbar">
        <div className="brand"><div className="brand-mark">A</div><div><strong>Amaform</strong><span>Local document editor</span></div></div>
        <div className="topbar-center"><span className="status-dot" />{status}</div>
        <div className="topbar-actions">
          <button className="secondary-button" type="button" onClick={() => fileInput.current?.click()}><FolderOpen size={16} />Import</button>
          <button className="icon-button" type="button" onClick={() => download(exportProjectBackup({ ...project, fields: history.present }), `${project.name}.amaform.json`, 'application/json')} title="Back up project"><Save size={17} /></button>
          <button className="icon-button" type="button" onClick={() => projectInput.current?.click()} title="Restore project"><FileJson size={17} /></button>
          <div className="export-control">
            <button className="primary-button" type="button" onClick={() => performExport('fillable')}><Download size={16} />Export fillable PDF</button>
            <button className="primary-button split" type="button" aria-label="More export options" onClick={() => setExportOpen((value) => !value)}><ChevronDown size={15} /></button>
            {exportOpen && <div className="export-menu"><button onClick={() => performExport('flattened')}>Export flattened preview</button></div>}
          </div>
        </div>
        <input ref={fileInput} type="file" accept="application/pdf,image/jpeg,image/png" hidden onChange={(event) => importFile(event.target.files?.[0])} />
        <input ref={projectInput} type="file" accept="application/json,.json" hidden onChange={async (event) => {
          const file = event.target.files?.[0]
          if (!file) return
          try {
            const restored = importProjectBackup(await file.text())
            setProject(restored)
            setHistory(createHistory(restored.fields))
            resetFields.current = restored.fields
            setSelectedId(restored.fields[0]?.id)
            setStatus('Project restored locally')
          } catch (error) { setWarning(error instanceof Error ? error.message : 'Project restore failed') }
        }} />
      </header>

      {progress !== undefined && <div className="progress-bar"><span style={{ width: `${Math.max(4, progress * 100)}%` }} /></div>}
      {warning && <div className="warning-banner"><ShieldAlert size={16} /><span>{warning}</span><button onClick={() => setWarning(undefined)}>Dismiss</button></div>}

      <section className="workspace">
        <FieldList project={project} fields={history.present} selectedId={selectedId} search={search} onSearch={setSearch} onSelect={setSelectedId} onAdd={addField} onClassification={classification} />
        <section className="editor-region">
          <div className="editor-toolbar">
            <div className="tool-group">
              <button className="tool-button active" title="Select fields"><MousePointer2 size={16} /></button>
              <button className="tool-button" onClick={addField} title="Add text field"><Type size={17} /></button>
              <span className="toolbar-divider" />
              <button className="tool-button" disabled={!history.past.length} onClick={() => setHistory((current) => historyReducer(current, { type: 'undo' }))} title="Undo"><Undo2 size={16} /></button>
              <button className="tool-button" disabled={!history.future.length} onClick={() => setHistory((current) => historyReducer(current, { type: 'redo' }))} title="Redo"><Redo2 size={16} /></button>
              <button className="tool-button" onClick={() => { setHistory(createHistory(resetFields.current)); setSelectedId(resetFields.current[0]?.id) }} title="Reset to detected fields"><RotateCw size={16} /></button>
            </div>
            <div className="page-controls">
              <button className="tool-button" disabled={pageIndex === 0} onClick={() => setPageIndex((value) => value - 1)} title="Previous page"><ChevronLeft size={16} /></button>
              <span>Page {pageIndex + 1} of {project.pages.length}</span>
              <button className="tool-button" disabled={pageIndex >= project.pages.length - 1} onClick={() => setPageIndex((value) => value + 1)} title="Next page"><ChevronRight size={16} /></button>
            </div>
            <div className="tool-group">
              <button className="tool-button" onClick={rotatePage} title="Rotate page"><RotateCw size={16} /></button>
              <span className="toolbar-divider" />
              <button className="tool-button" onClick={() => setZoom((value) => Math.max(0.5, value - 0.1))} title="Zoom out"><ZoomOut size={16} /></button>
              <span className="zoom-value">{Math.round(zoom * 100)}%</span>
              <button className="tool-button" onClick={() => setZoom((value) => Math.min(1.5, value + 0.1))} title="Zoom in"><ZoomIn size={16} /></button>
            </div>
          </div>
          {project.classification === 'official-credential' && <div className="draft-notice"><ShieldAlert size={15} /><span>Credential safeguards active. Exported changes are marked DRAFT / NOT VALID.</span></div>}
          {page && <DocumentCanvas page={page} fields={pageFields} selectedId={selectedId} zoom={zoom} onSelect={setSelectedId} onRectChange={(id, rect) => setHistory((current) => historyReducer(current, { type: 'update', id, patch: { rect } }))} />}
        </section>
        <FieldInspector field={selected} onPatch={updateSelected} onDelete={deleteSelected} />
      </section>
    </main>
  )
}
