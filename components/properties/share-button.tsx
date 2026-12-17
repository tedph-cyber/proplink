'use client'

import { useState } from 'react'
import { Share2, Check } from 'lucide-react'
import styles from '@/styles/property-detail.module.css'

export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false)

  const handleShare = async () => {
    const url = window.location.href
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // User cancelled the share sheet or clipboard access was denied.
    }
  }

  return (
    <button
      type="button"
      className={styles.shareBtn}
      onClick={handleShare}
      aria-label="Share this property"
    >
      {copied ? <Check size={17} aria-hidden="true" /> : <Share2 size={17} aria-hidden="true" />}
      <span>{copied ? 'Link copied' : 'Share'}</span>
    </button>
  )
}
