'use client'

import { useState } from 'react'
import { Check, ChevronDown, Copy, MessageCircle } from 'lucide-react'
import styles from '@/styles/enquiry-templates.module.css'

const TEMPLATES = [
  {
    title: 'Confirm availability and offer a viewing',
    body: 'Hello, thanks for your interest. The property is still available. When would you like to inspect it? Let me know what day and time works for you.',
  },
  {
    title: 'Share documents before the inspection',
    body: 'Hello, thanks for reaching out. I can share the title documents and survey details before you inspect. Which documents would you like to see first?',
  },
  {
    title: 'Follow up after a viewing',
    body: 'Hello, thanks for coming to see the property. Do you have any questions about the property or the documents? If you would like to proceed, let me know and we can agree the next steps.',
  },
]

export function EnquiryTemplates() {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState<number | null>(null)

  const copyTemplate = async (index: number) => {
    try {
      await navigator.clipboard.writeText(TEMPLATES[index].body)
      setCopied(index)
      window.setTimeout(() => setCopied((current) => (current === index ? null : current)), 2000)
    } catch {
      // Clipboard access was denied; the seller can still select and copy the text.
    }
  }

  return (
    <section className={styles.wrap}>
      <button
        type="button"
        className={styles.toggle}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        <span className={styles.toggleLabel}>
          <MessageCircle size={17} aria-hidden="true" />
          Enquiry reply templates
        </span>
        <ChevronDown
          size={17}
          aria-hidden="true"
          className={`${styles.chevron}${open ? ` ${styles.chevronOpen}` : ''}`}
        />
      </button>

      {open && (
        <div className={styles.panel}>
          <p className={styles.lead}>
            Copy a reply and send it from WhatsApp. Edit the details so the message matches your
            property and the buyer&apos;s question.
          </p>
          <div className={styles.list}>
            {TEMPLATES.map((template, index) => (
              <div key={template.title} className={styles.item}>
                <div className={styles.itemHead}>
                  <h3>{template.title}</h3>
                  <button
                    type="button"
                    className={styles.copyBtn}
                    onClick={() => copyTemplate(index)}
                    aria-label={`Copy template: ${template.title}`}
                  >
                    {copied === index ? (
                      <>
                        <Check size={14} aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy size={14} aria-hidden="true" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <p className={styles.body}>{template.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
