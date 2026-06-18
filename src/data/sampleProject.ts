import type { DocumentProject, FieldDefinition } from '../domain/model'

const style: FieldDefinition['style'] = {
  fontSize: 22,
  alignment: 'left',
  textColor: '#151515',
  backgroundColor: '#f5f0df',
}

const field = (
  id: string,
  name: string,
  value: string,
  rect: FieldDefinition['rect'],
  type: FieldDefinition['type'] = 'text',
  confidence = 0.94,
): FieldDefinition => ({
  id,
  pageIndex: 0,
  name,
  type,
  rect,
  originalValue: value,
  value,
  confidence,
  required: false,
  protected: false,
  style: { ...style, fontSize: type === 'multiline' ? 18 : 22 },
})

export function createSampleProject(): DocumentProject {
  const now = new Date().toISOString()
  return {
    version: 1,
    id: 'vehicle-registration-sample',
    name: 'Vehicle registration sample',
    createdAt: now,
    updatedAt: now,
    sourceKind: 'image',
    sourceName: 'sample-registration.jpeg',
    classification: 'official-credential',
    pages: [{
      id: 'sample-page-1',
      width: 1024,
      height: 1024,
      rotation: 0,
      imageUrl: '/sample-registration.jpeg',
      extractionStatus: 'ready',
      extractionMethod: 'sample',
    }],
    fields: [
      field('plate-number', 'Plate number', 'P71WBC', { x: 0.31, y: 0.477, width: 0.18, height: 0.041 }, 'text', 0.96),
      field('expiration', 'Expiration', '12/2026', { x: 0.71, y: 0.477, width: 0.14, height: 0.041 }, 'date', 0.93),
      field('vin', 'VIN', '5UXKU254F0N76844', { x: 0.22, y: 0.533, width: 0.33, height: 0.041 }, 'text', 0.95),
      field('owner-block', 'Owner block', 'MUHANAD ABU ALI\n147 12TH AVE\nPATERSON NJ 07501', { x: 0.144, y: 0.621, width: 0.27, height: 0.103 }, 'multiline', 0.91),
      field('class-reference', 'Class / DL ref', 'PASSENGER 07\nDL:K386 17169 01043\nINITIAL PT:PA', { x: 0.526, y: 0.614, width: 0.32, height: 0.118 }, 'multiline', 0.88),
      field('fee', 'Fee', '46.50', { x: 0.195, y: 0.74, width: 0.13, height: 0.044 }, 'number', 0.9),
    ],
  }
}
