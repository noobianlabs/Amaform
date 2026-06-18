import type { DocumentProject } from '../domain/model'

export function exportProjectBackup(project: DocumentProject): string {
  return JSON.stringify(project, null, 2)
}

export function importProjectBackup(json: string): DocumentProject {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    throw new Error('This is not a valid Amaform project file')
  }

  if (!parsed || typeof parsed !== 'object' || !('version' in parsed) || parsed.version !== 1) {
    throw new Error('Unsupported Amaform project version')
  }

  const project = parsed as Partial<DocumentProject>
  if (!project.id || !project.name || !Array.isArray(project.pages) || !Array.isArray(project.fields)) {
    throw new Error('This Amaform project is incomplete')
  }

  return project as DocumentProject
}
