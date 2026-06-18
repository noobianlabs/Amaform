import type { NormalizedRect } from './geometry'

export type FieldType = 'text' | 'multiline' | 'date' | 'number' | 'checkbox' | 'signature'
export type DocumentClassification = 'ordinary-document' | 'official-credential'
export type ExtractionMethod = 'embedded-text' | 'ocr' | 'manual' | 'sample'

export interface TextRegion {
  id: string
  text: string
  confidence: number
  rect: NormalizedRect
}

export interface FieldStyle {
  fontSize: number
  alignment: 'left' | 'center' | 'right'
  textColor: string
  backgroundColor: string
}

export interface FieldDefinition {
  id: string
  pageIndex: number
  name: string
  type: FieldType
  rect: NormalizedRect
  originalValue: string
  value: string
  confidence: number
  required: boolean
  protected: boolean
  style: FieldStyle
}

export interface PageSource {
  id: string
  width: number
  height: number
  rotation: 0 | 90 | 180 | 270
  imageUrl: string
  extractionStatus: 'idle' | 'processing' | 'ready' | 'error'
  extractionMethod: ExtractionMethod
}

export interface DocumentProject {
  version: 1
  id: string
  name: string
  createdAt: string
  updatedAt: string
  sourceKind: 'image' | 'pdf'
  sourceName: string
  sourceDataUrl?: string
  classification: DocumentClassification
  pages: PageSource[]
  fields: FieldDefinition[]
}

export interface ExtractionResult {
  method: ExtractionMethod
  regions: TextRegion[]
  fields: FieldDefinition[]
  warnings: string[]
}

export interface ExportOptions {
  mode: 'fillable' | 'flattened'
  watermarkOfficialDocument: boolean
}
