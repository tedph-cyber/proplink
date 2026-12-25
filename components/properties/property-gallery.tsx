'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, X, Play } from 'lucide-react'
import { PropertyMedia } from '@/lib/types'
import styles from '@/styles/property-gallery.module.css'

interface PropertyGalleryProps {
  media: PropertyMedia[]
  title: string
}

function MediaContent({
  item,
  title,
  sizes,
  priority = false,
}: {
  item: PropertyMedia
  title: string
  sizes: string
  priority?: boolean
}) {
  if (item.media_type === 'video') {
    return (
      <>
        <video src={item.media_url} muted preload="metadata" className={styles.media} />
        <span className={styles.playBadge} aria-hidden="true">
          <Play size={18} fill="currentColor" />
        </span>
      </>
    )
  }
  return (
    <Image
      src={item.media_url}
      alt={title}
      fill
      sizes={sizes}
      loading={priority ? 'eager' : 'lazy'}
      className={styles.media}
    />
  )
}

export function PropertyGallery({ media, title }: PropertyGalleryProps) {
  const [active, setActive] = useState(0)
  const [lightbox, setLightbox] = useState<number | null>(null)

  useEffect(() => {
    setActive(0)
  }, [media])

  const count = media.length
  const current = media[Math.min(active, Math.max(count - 1, 0))]

  const closeLightbox = useCallback(() => setLightbox(null), [])
  const prev = useCallback(
    () => setLightbox((i) => (i === null ? i : (i - 1 + count) % count)),
    [count]
  )
  const next = useCallback(
    () => setLightbox((i) => (i === null ? i : (i + 1) % count)),
    [count]
  )

  useEffect(() => {
    if (lightbox === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [lightbox, closeLightbox, prev, next])

  if (count === 0 || !current) {
    return <div className={styles.empty}>No media available</div>
  }

  const lightboxItem = lightbox !== null ? media[lightbox] : null

  return (
    <div className={styles.gallery}>
      <button
        type="button"
        className={styles.main}
        onClick={() => setLightbox(active)}
        aria-label={`Open media ${active + 1} of ${count} in full screen`}
      >
        <MediaContent
          item={current}
          title={`${title} — media ${active + 1}`}
          sizes="(max-width: 900px) 100vw, 1240px"
          priority
        />
        <span className={styles.counter} aria-hidden="true">
          {active + 1} / {count}
        </span>
      </button>

      {count > 1 && (
        <div className={styles.thumbs} role="tablist" aria-label="Property media">
          {media.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === active}
              aria-label={`Show media ${idx + 1}`}
              className={`${styles.thumb} ${idx === active ? styles.thumbActive : ''}`}
              onClick={() => setActive(idx)}
            >
              <MediaContent item={item} title={`${title} preview ${idx + 1}`} sizes="120px" />
            </button>
          ))}
        </div>
      )}

      {lightboxItem && (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          aria-label={`${title} media viewer`}
          onClick={closeLightbox}
        >
          <button
            type="button"
            className={styles.lbClose}
            onClick={closeLightbox}
            aria-label="Close media viewer"
          >
            <X size={22} aria-hidden="true" />
          </button>

          {count > 1 && (
            <button
              type="button"
              className={`${styles.lbNav} ${styles.lbPrev}`}
              onClick={(e) => { e.stopPropagation(); prev() }}
              aria-label="Previous media"
            >
              <ChevronLeft size={24} aria-hidden="true" />
            </button>
          )}

          <div className={styles.lbStage} onClick={(e) => e.stopPropagation()}>
            {lightboxItem.media_type === 'video' ? (
              <video
                key={lightboxItem.id}
                src={lightboxItem.media_url}
                controls
                autoPlay
                className={styles.lbVideo}
              />
            ) : (
              <div className={styles.lbImage}>
                <Image
                  src={lightboxItem.media_url}
                  alt={`${title} — media ${lightbox! + 1}`}
                  fill
                  sizes="90vw"
                  className={styles.lbImg}
                />
              </div>
            )}
          </div>

          {count > 1 && (
            <button
              type="button"
              className={`${styles.lbNav} ${styles.lbNext}`}
              onClick={(e) => { e.stopPropagation(); next() }}
              aria-label="Next media"
            >
              <ChevronRight size={24} aria-hidden="true" />
            </button>
          )}

          <span className={styles.lbCount} aria-hidden="true">
            {lightbox! + 1} / {count}
          </span>
        </div>
      )}
    </div>
  )
}
