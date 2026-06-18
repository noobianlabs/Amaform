import { get, set } from 'idb-keyval'
import type { DocumentProject } from '../domain/model'

const ACTIVE_PROJECT_KEY = 'amaform:active-project:v1'

export async function saveProject(project: DocumentProject): Promise<void> {
  await set(ACTIVE_PROJECT_KEY, project)
}

export async function loadProject(): Promise<DocumentProject | undefined> {
  const project = await get<DocumentProject>(ACTIVE_PROJECT_KEY)
  return project?.version === 1 ? project : undefined
}
