'use client'

import { useLang } from '@/lib/i18n/language-context'
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import Image from 'next/image'
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch'
import { cn } from '@/lib/utils'
import { publicImageUrl } from '@/lib/storage'
import type { ProductImage } from '@/lib/domain'

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const { rtl } = useLang()
  const [active, setActive] = useState(0)
  const sorted = [...images].sort((a, b) => a.position - b.position)
  const current = sorted[active]
  const src = current ? publicImageUrl(current.storagePath) : ''

  if (sorted.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-xl border border-border bg-card text-sm text-muted-foreground">
        {rtl ? 'تصویر دستیاب نہیں' : 'No image available'}
      </div>
    )
  }

  return (
    <div className="grid min-w-0 gap-4">
      <div className="surface-card relative aspect-square overflow-hidden rounded-xl">
        <TransformWrapper
          key={current.id}
          initialScale={1}
          minScale={1}
          maxScale={4}
          centerOnInit
          wheel={{ disabled: true }}
          doubleClick={{ mode: 'zoomIn', step: 0.7 }}
        >
          {({ zoomIn, zoomOut, resetTransform }) => (
            <>
              <TransformComponent wrapperClass="!h-full !w-full" contentClass="!h-full !w-full">
                {src ? (
                  <Image
                    src={src}
                    alt={current.altText ?? name}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    width={1000}
                    height={1000}
                    className="h-full w-full object-cover"
                    priority
                  />
                ) : null}
              </TransformComponent>
              <div className="absolute bottom-3 end-3 flex rounded-full bg-background/85">
                <button
                  aria-label={rtl ? 'چھوٹا کریں' : 'Zoom out'}
                  onClick={() => zoomOut()}
                  className="grid h-11 w-11 place-items-center hover:text-primary"
                >
                  <ZoomOut size={19} />
                </button>
                <button
                  aria-label={rtl ? 'اصل سائز' : 'Reset zoom'}
                  onClick={() => resetTransform()}
                  className="grid h-11 w-11 place-items-center hover:text-primary"
                >
                  <RotateCcw size={18} />
                </button>
                <button
                  aria-label={rtl ? 'بڑا کریں' : 'Zoom in'}
                  onClick={() => zoomIn()}
                  className="grid h-11 w-11 place-items-center hover:text-primary"
                >
                  <ZoomIn size={19} />
                </button>
              </div>
            </>
          )}
        </TransformWrapper>
      </div>

      {sorted.length > 1 ? (
        <div className="grid grid-cols-4 gap-3">
          {sorted.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActive(i)}
              className={cn(
                'relative aspect-square overflow-hidden rounded-lg border transition-colors',
                i === active ? 'border-primary' : 'border-border hover:border-primary/40',
              )}
              aria-label={`${rtl ? 'تصویر' : 'View image'} ${i + 1}`}
              aria-pressed={i === active}
            >
              <Image
                src={publicImageUrl(img.storagePath)}
                alt={img.altText ?? `${name} view ${i + 1}`}
                fill
                sizes="120px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
