'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  Search, Tag, TrendingUp, HardHat, Globe, PiggyBank,
  MessageCircle, ArrowRight, X,
} from 'lucide-react'
import { LANDING_INTENTS } from '@/lib/landing-content'
import { COMPANY_WHATSAPP } from '@/lib/constants'
import { buildWhatsAppLink } from '@/lib/utils'
import styles from '@/styles/how-we-help.module.css'

gsap.registerPlugin(ScrollTrigger)

const INTENT_ICONS: Record<string, typeof Search> = {
  buy: Search,
  sell: Tag,
  invest: TrendingUp,
  develop: HardHat,
  diaspora: Globe,
  'affordable-housing': PiggyBank,
}

export function HowWeHelp() {
  const [openId, setOpenId] = useState<string>('')
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.from(`.${styles.reveal}`, {
        opacity: 0,
        y: 24,
        duration: 0.65,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 78%' },
      })
    }, el)
    return () => ctx.revert()
  }, [])

  const active = LANDING_INTENTS.find(i => i.id === openId) || null
  const toggle = (id: string) => setOpenId(prev => (prev === id ? '' : id))

  return (
    <section className={`${styles.section} ${styles.divided}`} id="how-we-help" ref={sectionRef}>
      <div className="wrap">
        <div className={`${styles.head} ${styles.reveal}`}>
          <p className={styles.eyebrow}>How we can help</p>
          <h2 className={`${styles.display} ${styles.title}`}>
            Wherever you are in your property journey
          </h2>
          <p className={styles.sub}>
            Clear, direct pathways for buyers, owners and diaspora investors across Nigeria.
          </p>
        </div>

        <div className={styles.grid}>
          {LANDING_INTENTS.map(intent => {
            const Icon = INTENT_ICONS[intent.id] ?? Search
            const isOpen = openId === intent.id
            return (
              <article
                key={intent.id}
                className={`${styles.card} ${isOpen ? styles.cardOpen : ''} ${styles.reveal}`}
              >
                <span className={styles.cardIcon} aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span className={styles.cardEyebrow}>{intent.eyebrow}</span>
                <h3 className={styles.cardHeadline}>{intent.headline}</h3>
                <p className={styles.cardBody}>{intent.summary}</p>
                <button
                  type="button"
                  className={styles.cardLink}
                  onClick={() => toggle(intent.id)}
                  aria-expanded={isOpen}
                  aria-controls={`help-panel-${intent.id}`}
                >
                  {isOpen ? 'Hide steps' : 'See the steps'}
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </article>
            )
          })}
        </div>

        {active && (
          <div
            id={`help-panel-${active.id}`}
            role="region"
            aria-label={`${active.eyebrow} steps`}
            className={styles.detail}
          >
            <div className={styles.detailHead}>
              <div>
                <p className={styles.detailEyebrow}>{active.eyebrow}</p>
                <h3 className={styles.detailTitle}>{active.headline}</h3>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setOpenId('')}
                aria-label="Close steps"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <p className={styles.standfirst}>{active.standfirst}</p>

            <ol className={styles.funnel}>
              {active.steps.map((step, i) => (
                <li key={step.title} className={styles.funnelStep}>
                  <span className={styles.funnelNum} aria-hidden="true">{i + 1}</span>
                  <span className={styles.funnelText}>
                    <span className={styles.funnelTitle}>{step.title}</span>
                    <span className={styles.funnelBody}>{step.body}</span>
                  </span>
                </li>
              ))}
            </ol>

            <a
              href={buildWhatsAppLink(COMPANY_WHATSAPP, active.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.waBtn}
            >
              <MessageCircle size={18} aria-hidden="true" />
              Start on WhatsApp
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
