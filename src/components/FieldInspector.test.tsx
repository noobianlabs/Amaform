import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { FieldInspector } from './FieldInspector'
import type { FieldDefinition } from '../domain/model'

const field: FieldDefinition = {
  id: 'plate', pageIndex: 0, name: 'Plate number', type: 'text',
  rect: { x: 0.3, y: 0.48, width: 0.18, height: 0.04 },
  originalValue: 'P71WBC', value: 'P71WBC', confidence: 0.96,
  required: false, protected: false,
  style: { fontSize: 22, alignment: 'left', textColor: '#111827', backgroundColor: '#f7f3e5' },
}

describe('FieldInspector', () => {
  it('emits value changes for the selected field', async () => {
    const onPatch = vi.fn()
    function Harness() {
      const [current, setCurrent] = useState(field)
      return <FieldInspector field={current} onPatch={(patch) => {
        onPatch(patch)
        setCurrent((value) => ({ ...value, ...patch }))
      }} onDelete={() => undefined} />
    }
    render(<Harness />)

    const input = screen.getByLabelText('Field value')
    await userEvent.clear(input)
    await userEvent.type(input, 'NEW123')

    expect(onPatch).toHaveBeenLastCalledWith({ value: 'NEW123' })
  })
})
