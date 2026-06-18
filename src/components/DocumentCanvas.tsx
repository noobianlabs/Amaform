import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Group, Image as KonvaImage, Layer, Rect, Stage, Text, Transformer } from 'react-konva'
import type Konva from 'konva'
import type { FieldDefinition, PageSource } from '../domain/model'

interface DocumentCanvasProps {
  page: PageSource
  fields: FieldDefinition[]
  selectedId: string | undefined
  zoom: number
  onSelect: (id: string | undefined) => void
  onRectChange: (id: string, rect: FieldDefinition['rect']) => void
}

function useImage(url: string) {
  const [image, setImage] = useState<HTMLImageElement>()
  useEffect(() => {
    const next = new Image()
    next.onload = () => setImage(next)
    next.src = url
    return () => { next.onload = null }
  }, [url])
  return image
}

export function DocumentCanvas({ page, fields, selectedId, zoom, onSelect, onRectChange }: DocumentCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const selectedRef = useRef<Konva.Group>(null)
  const transformerRef = useRef<Konva.Transformer>(null)
  const [containerWidth, setContainerWidth] = useState(760)
  const image = useImage(page.imageUrl)

  useLayoutEffect(() => {
    if (!containerRef.current) return
    const observer = new ResizeObserver(([entry]) => setContainerWidth(Math.max(320, entry.contentRect.width - 48)))
    observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!transformerRef.current) return
    transformerRef.current.nodes(selectedRef.current ? [selectedRef.current] : [])
    transformerRef.current.getLayer()?.batchDraw()
  }, [selectedId])

  const rotated = page.rotation === 90 || page.rotation === 270
  const aspect = rotated ? page.height / page.width : page.width / page.height
  const width = Math.min(containerWidth, 820) * zoom
  const height = width / aspect
  const imageProps = page.rotation === 0
    ? { x: 0, y: 0, width, height, rotation: 0 }
    : page.rotation === 90
      ? { x: width, y: 0, width: height, height: width, rotation: 90 }
      : page.rotation === 180
        ? { x: width, y: height, width, height, rotation: 180 }
        : { x: 0, y: height, width: height, height: width, rotation: 270 }

  return (
    <div className="canvas-scroll" ref={containerRef}>
      <div className="document-frame" style={{ width, height }}>
        <Stage width={width} height={height} onMouseDown={(event) => {
          if (event.target === event.target.getStage() || event.target.name() === 'page-image') onSelect(undefined)
        }}>
          <Layer>
            {image && <KonvaImage name="page-image" image={image} {...imageProps} />}
            {fields.map((field) => {
              const x = field.rect.x * width
              const y = field.rect.y * height
              const fieldWidth = field.rect.width * width
              const fieldHeight = field.rect.height * height
              const selected = selectedId === field.id
              const changed = field.value !== field.originalValue
              return (
                <Group
                  key={field.id}
                  ref={selected ? selectedRef : undefined}
                  x={x} y={y} width={fieldWidth} height={fieldHeight}
                  draggable
                  onClick={() => onSelect(field.id)}
                  onTap={() => onSelect(field.id)}
                  onDragEnd={(event) => onRectChange(field.id, { ...field.rect, x: event.target.x() / width, y: event.target.y() / height })}
                  onTransformEnd={() => {
                    const node = selectedRef.current
                    if (!node) return
                    const scaleX = node.scaleX()
                    const scaleY = node.scaleY()
                    node.scaleX(1)
                    node.scaleY(1)
                    onRectChange(field.id, {
                      x: node.x() / width,
                      y: node.y() / height,
                      width: Math.max(18, fieldWidth * scaleX) / width,
                      height: Math.max(18, fieldHeight * scaleY) / height,
                    })
                  }}
                >
                  <Rect width={fieldWidth} height={fieldHeight} fill={changed ? field.style.backgroundColor : 'rgba(37, 99, 235, 0.10)'} stroke={selected ? '#0f766e' : field.confidence < 0.8 ? '#d97706' : '#2563eb'} strokeWidth={selected ? 2.5 : 1.5} cornerRadius={3} />
                  {changed && <Text text={field.value} width={fieldWidth} height={fieldHeight} padding={3} fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize={Math.min(field.style.fontSize * zoom, fieldHeight - 3)} fill={field.style.textColor} align={field.style.alignment} verticalAlign="middle" wrap={field.type === 'multiline' ? 'word' : 'none'} />}
                  {selected && <Group y={-22}><Rect width={Math.max(80, field.name.length * 7 + 14)} height={22} fill="#122033" cornerRadius={[4, 4, 0, 0]} /><Text text={field.name} x={7} y={5} fontSize={11} fontStyle="600" fill="#ffffff" /></Group>}
                </Group>
              )
            })}
            <Transformer ref={transformerRef} rotateEnabled={false} keepRatio={false} anchorSize={8} borderStroke="#0f766e" anchorFill="#ffffff" anchorStroke="#0f766e" boundBoxFunc={(oldBox, newBox) => newBox.width < 18 || newBox.height < 18 ? oldBox : newBox} />
          </Layer>
        </Stage>
        {page.extractionStatus === 'processing' && <div className="canvas-processing">Reading page locally…</div>}
      </div>
    </div>
  )
}
