'use client'

import { useLang } from '@/lib/i18n/language-context'
import { useState } from 'react'
import Image from 'next/image'
import { useReducedMotion } from 'motion/react'
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch'
import { cn } from '@/lib/utils'
import { publicImageUrl } from '@/lib/storage'
import type { ProductImage } from '@/lib/domain'
import { IconZoomIn, IconZoomOut, IconReset } from '@/components/icons'

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const { rtl } = useLang()
  const [activeId, setActiveId] = useState<string | null>(null)
  const [zoomed, setZoomed] = useState(false)
  const reduceMotion = useReducedMotion()
  const motionDuration = reduceMotion ? 0 : 180
  const sorted = [...images]
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.position - b.position)
    .map((image) => ({ ...image, src: publicImageUrl(image.storagePath) }))
    .filter((image) => image.src)
  const active = Math.max(
    0,
    sorted.findIndex((image) => image.id === activeId),
  )
  const current = sorted[active]

  if (!current) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-xl border border-border bg-card text-sm text-muted-foreground">
        {rtl ? 'تصویر دستیاب نہیں' : 'No image available'}
      </div>
    )
  }

  return (
    <figure aria-label={rtl ? 'زیور کی تصاویر' : 'Product gallery'} className="grid min-w-0 gap-3">
      <div className="relative aspect-square overflow-hidden rounded-xl border border-border bg-card">
        <TransformWrapper
          key={current.id}
          minScale={1}
          maxScale={4}
          centerOnInit
          wheel={{ disabled: true }}
          panning={{ disabled: !zoomed }}
          autoAlignment={{ disabled: Boolean(reduceMotion) }}
          onTransform={(_, { scale }) => setZoomed(scale > 1.01)}
          velocityAnimation={{ disabled: Boolean(reduceMotion) }}
          doubleClick={{ mode: 'zoomIn', step: 0.7, animationTime: motionDuration }}
        >
          {({ zoomIn, zoomOut, resetTransform }) => (
            <>
              <TransformComponent wrapperClass="!h-full !w-full" contentClass="!relative !h-full !w-full">
                <Image
                  src={current.src}
                  alt={current.altText || name}
                  sizes="(min-width: 1440px) 680px, (min-width: 768px) 51vw, 94vw"
                  fill
                  className="object-contain"
                  preload={active === 0}
                  draggable={false}
                />
              </TransformComponent>
              <div className="absolute bottom-3 end-3 flex rounded-full border border-border bg-background/90 text-foreground">
                <button
                  type="button"
                  aria-label={rtl ? 'تصویر چھوٹی کریں' : 'Zoom out'}
                  onClick={() => zoomOut(0.5, motionDuration)}
                  className="grid size-11 place-items-center rounded-full hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <IconZoomOut aria-hidden="true" className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label={rtl ? 'اصل سائز' : 'Reset zoom'}
                  onClick={() => resetTransform(motionDuration)}
                  className="grid size-11 place-items-center rounded-full hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <IconReset aria-hidden="true" className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label={rtl ? 'تصویر بڑی کریں' : 'Zoom in'}
                  onClick={() => zoomIn(0.5, motionDuration)}
                  className="grid size-11 place-items-center rounded-full hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <IconZoomIn aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>
            </>
          )}
        </TransformWrapper>
      </div>

      {sorted.length > 1 && (
        <>
          <figcaption aria-live="polite" className="sr-only">
            {rtl ? `تصویر ${active + 1}، کل ${sorted.length}` : `Image ${active + 1} of ${sorted.length}`}
          </figcaption>
          <div className="flex flex-wrap gap-2">
            {sorted.map((image, index) => (
              <button
                key={image.id}
                type="button"
                onClick={() => {
                  if (image.id !== current.id) setZoomed(false)
                  setActiveId(image.id)
                }}
                className={cn(
                  'relative size-14 overflow-hidden rounded-md border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:size-[72px]',
                  index === active ? 'border-primary' : 'border-border hover:border-primary/60',
                )}
                aria-label={rtl ? `تصویر ${index + 1} دیکھیں` : `View image ${index + 1}`}
                aria-pressed={index === active}
              >
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 72px, 56px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        </>
      )}
    </figure>
  )
}
