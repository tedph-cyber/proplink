'use client'

import { useEffect, useState } from 'react'
import { CalendarDays, ExternalLink, X } from 'lucide-react'
import { buildWhatsAppLink } from '@/lib/utils'
import styles from '@/styles/viewing-request.module.css'

interface ViewingRequestProps {
  propertyId: string
  propertyTitle: string
  sellerPhone: string
}

function pad(value: number) {
  return String(value).padStart(2, '0')
}

function formatIcsLocal(date: Date) {
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `T${pad(date.getHours())}${pad(date.getMinutes())}00`
  )
}

function escapeIcs(value: string) {
  return value.replace(/[\\;,]/g, ' ').replace(/\n/g, '\\n')
}

export function ViewingRequest({ propertyId, propertyTitle, sellerPhone }: ViewingRequestProps) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [note, setNote] = useState('')
  const [downloadNote, setDownloadNote] = useState('')

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  const message = [
    `Hi, I'd like to arrange a viewing for "${propertyTitle}" (ID: ${propertyId}).`,
    name.trim() && `Name: ${name.trim()}`,
    date && `Preferred date: ${date}`,
    time && `Preferred time: ${time}`,
    note.trim() && `Note: ${note.trim()}`,
  ]
    .filter(Boolean)
    .join('\n')

  const whatsappLink = buildWhatsAppLink(sellerPhone, message)
  const today = new Date().toISOString().split('T')[0]
  const canDownloadReminder = Boolean(date && time)
  const propertyUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/properties/${propertyId}` : ''

  const downloadReminder = () => {
    if (!date || !time) return
    const start = new Date(`${date}T${time}`)
    if (Number.isNaN(start.getTime())) return
    const end = new Date(start.getTime() + 60 * 60 * 1000)
    const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//StrongTower Holdings//Viewing Reminder//EN',
      'BEGIN:VEVENT',
      `UID:${propertyId}-${start.getTime()}@strongtowerholdings`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${formatIcsLocal(start)}`,
      `DTEND:${formatIcsLocal(end)}`,
      `SUMMARY:${escapeIcs(`Viewing: ${propertyTitle}`)}`,
      `DESCRIPTION:${escapeIcs(
        `Reminder only. Your viewing is confirmed once the seller replies on WhatsApp.\n${propertyUrl}`
      )}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'strongtower-viewing-reminder.ics'
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    setDownloadNote('Reminder downloaded. The seller still needs to confirm the time.')
  }

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setOpen(true)}
      >
        <CalendarDays size={17} aria-hidden="true" />
        Request a viewing
      </button>

      {open && (
        <div
          className={styles.overlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="viewing-request-title"
          onClick={() => setOpen(false)}
        >
          <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
            <div className={styles.panelHead}>
              <div>
                <p className={styles.eyebrow}>Arrange an inspection</p>
                <h2 id="viewing-request-title" className={styles.panelTitle}>
                  Request a viewing
                </h2>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setOpen(false)}
                aria-label="Close viewing request"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <p className={styles.lead}>
              We&apos;ll open WhatsApp with your request ready to send. The seller confirms the
              date, time and exact location.
            </p>

            <div className={styles.form}>
              <label className={styles.field}>
                <span>Your name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ada"
                  autoComplete="name"
                />
              </label>

              <div className={styles.row}>
                <label className={styles.field}>
                  <span>Preferred date</span>
                  <input
                    type="date"
                    value={date}
                    min={today}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </label>
                <label className={styles.field}>
                  <span>Preferred time</span>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </label>
              </div>

              <label className={styles.field}>
                <span>Note (optional)</span>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  placeholder="Anything the seller should know before the viewing"
                />
              </label>
            </div>

            <div className={styles.actions}>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.primaryBtn}
              >
                Open WhatsApp with request
                <ExternalLink size={15} aria-hidden="true" />
              </a>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={downloadReminder}
                disabled={!canDownloadReminder}
              >
                <CalendarDays size={16} aria-hidden="true" />
                Add reminder to calendar
              </button>
            </div>

            {downloadNote && <p className={styles.downloadNote}>{downloadNote}</p>}
            {!canDownloadReminder && (
              <p className={styles.hint}>Pick a date and time to download a calendar reminder.</p>
            )}

            <ol className={styles.steps}>
              <li>Send the request on WhatsApp and wait for the seller&apos;s reply.</li>
              <li>Confirm the exact location and time before you travel.</li>
              <li>Inspect the property and verify documents with your lawyer before any payment.</li>
            </ol>
          </div>
        </div>
      )}
    </>
  )
}
