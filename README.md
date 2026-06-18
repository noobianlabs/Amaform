# Amaform

Amaform is a local-first document editor that turns PDFs and images into reviewable, editable fields. Documents stay in the browser while text extraction, field editing, project storage, and PDF export run locally.

## Features

- PDF, JPG, and PNG import
- Offline OCR with bundled Tesseract language and WebAssembly assets
- Editable, draggable, and resizable field overlays
- Manual field creation with undo and redo
- Local IndexedDB autosave and JSON project backups
- Fillable AcroForm and flattened PDF export
- Mandatory `DRAFT / NOT VALID` marking for altered official credentials

## Development

```bash
pnpm install
pnpm dev
```

Quality checks:

```bash
pnpm test
pnpm lint
pnpm build
```

## Safety

Amaform does not regenerate barcodes, signatures, seals, holograms, or other security elements. Altered government IDs and credentials are exported only as clearly marked drafts.
