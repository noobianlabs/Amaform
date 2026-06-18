import { createWorker, OEM } from 'tesseract.js'
import * as pdfjs from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { classifyDocument } from '../domain/classification'
import { inferFields } from '../domain/inference'
import type { DocumentProject, FieldDefinition, PageSource, TextRegion } from '../domain/model'
import { ocrWordsToRegions, pdfTextItemsToRegions, type OcrWord, type PdfTextItem } from './extraction'

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

export interface LoadDocumentResult {
  project: DocumentProject
  warnings: string[]
}

type ProgressCallback = (progress: number, message: string) => void

function fileToDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('The selected file could not be read'))
    reader.readAsDataURL(file)
  })
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('The selected image could not be decoded'))
    image.src = url
  })
}

function flattenWords(blocks: unknown): OcrWord[] {
  if (!Array.isArray(blocks)) return []
  return blocks.flatMap((block) => {
    const paragraphs = typeof block === 'object' && block && 'paragraphs' in block ? block.paragraphs : []
    return Array.isArray(paragraphs) ? paragraphs.flatMap((paragraph) => {
      const lines = typeof paragraph === 'object' && paragraph && 'lines' in paragraph ? paragraph.lines : []
      return Array.isArray(lines) ? lines.flatMap((line) => {
        const words = typeof line === 'object' && line && 'words' in line ? line.words : []
        return Array.isArray(words) ? words as OcrWord[] : []
      }) : []
    }) : []
  })
}

async function runOcr(imageUrl: string, width: number, height: number, onProgress: ProgressCallback): Promise<TextRegion[]> {
  const worker = await createWorker('eng', OEM.LSTM_ONLY, {
    langPath: `${window.location.origin}/ocr`,
    workerPath: `${window.location.origin}/ocr/worker.min.js`,
    corePath: `${window.location.origin}/ocr/core`,
    logger: (status) => {
      if (typeof status.progress === 'number') onProgress(status.progress, status.status)
    },
  })
  try {
    const result = await worker.recognize(imageUrl, { rotateAuto: true }, { blocks: true })
    return ocrWordsToRegions(flattenWords(result.data.blocks), width, height)
  } finally {
    await worker.terminate()
  }
}

function buildProject(file: File, sourceKind: DocumentProject['sourceKind'], sourceDataUrl: string, pages: PageSource[], fields: FieldDefinition[], text: string): DocumentProject {
  const now = new Date().toISOString()
  return {
    version: 1,
    id: `project-${crypto.randomUUID()}`,
    name: file.name.replace(/\.[^.]+$/, ''),
    createdAt: now,
    updatedAt: now,
    sourceKind,
    sourceName: file.name,
    sourceDataUrl,
    classification: classifyDocument(text),
    pages,
    fields,
  }
}

async function loadImageDocument(file: File, onProgress: ProgressCallback): Promise<LoadDocumentResult> {
  const dataUrl = await fileToDataUrl(file)
  const image = await loadImage(dataUrl)
  onProgress(0.05, 'Reading image locally')
  let regions: TextRegion[] = []
  const warnings: string[] = []
  try {
    regions = await runOcr(dataUrl, image.naturalWidth, image.naturalHeight, onProgress)
  } catch {
    warnings.push('Automatic text detection was unavailable. Draw fields manually to continue.')
  }
  const fields = inferFields(regions, 0)
  if (!fields.length) warnings.push('No label-value pairs were confirmed. Review the page and add fields where needed.')
  const page: PageSource = {
    id: 'page-1', width: image.naturalWidth, height: image.naturalHeight, rotation: 0,
    imageUrl: dataUrl, extractionStatus: 'ready', extractionMethod: regions.length ? 'ocr' : 'manual',
  }
  return { project: buildProject(file, 'image', dataUrl, [page], fields, regions.map((region) => region.text).join(' ')), warnings }
}

async function loadPdfDocument(file: File, onProgress: ProgressCallback): Promise<LoadDocumentResult> {
  const buffer = await file.arrayBuffer()
  const sourceDataUrl = await fileToDataUrl(file)
  const pdf = await pdfjs.getDocument({ data: buffer }).promise
  const pages: PageSource[] = []
  const fields: FieldDefinition[] = []
  const allText: string[] = []
  const warnings: string[] = []

  for (let index = 0; index < pdf.numPages; index += 1) {
    onProgress(index / pdf.numPages, `Reading page ${index + 1} of ${pdf.numPages}`)
    const pdfPage = await pdf.getPage(index + 1)
    const viewport = pdfPage.getViewport({ scale: 1.6 })
    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(viewport.width)
    canvas.height = Math.ceil(viewport.height)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Your browser could not create a document canvas')
    await pdfPage.render({ canvas, canvasContext: context, viewport }).promise
    const imageUrl = canvas.toDataURL('image/jpeg', 0.92)
    const textContent = await pdfPage.getTextContent()
    let regions = pdfTextItemsToRegions(textContent.items.filter((item) => 'str' in item) as PdfTextItem[], viewport.width / 1.6, viewport.height / 1.6)
    let method: PageSource['extractionMethod'] = 'embedded-text'
    if (!regions.length) {
      try {
        regions = await runOcr(imageUrl, canvas.width, canvas.height, onProgress)
        method = 'ocr'
      } catch {
        method = 'manual'
        warnings.push(`Page ${index + 1}: text detection failed; manual fields remain available.`)
      }
    }
    allText.push(...regions.map((region) => region.text))
    fields.push(...inferFields(regions, index))
    pages.push({
      id: `page-${index + 1}`, width: canvas.width, height: canvas.height, rotation: 0,
      imageUrl, extractionStatus: 'ready', extractionMethod: method,
    })
  }
  if (!fields.length) warnings.push('No label-value pairs were confirmed. Review each page and add fields where needed.')
  return { project: buildProject(file, 'pdf', sourceDataUrl, pages, fields, allText.join(' ')), warnings }
}

export async function loadDocument(file: File, onProgress: ProgressCallback): Promise<LoadDocumentResult> {
  if (file.size > 25 * 1024 * 1024) throw new Error('Choose a document smaller than 25 MB for local processing')
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    return loadPdfDocument(file, onProgress)
  }
  if (file.type.startsWith('image/') || /\.(png|jpe?g)$/i.test(file.name)) {
    return loadImageDocument(file, onProgress)
  }
  throw new Error('Amaform supports PDF, JPG, and PNG files')
}
