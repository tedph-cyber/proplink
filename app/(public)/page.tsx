'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  Search, MapPin, Shield, MessageCircle, Sparkles,
  ArrowUpRight, ArrowRight, Home as HomeIcon
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { NIGERIAN_STATES } from '@/lib/constants'
import { estimateReadTime } from '@/lib/utils'
import type { Property, PropertyMedia, BlogPost } from '@/lib/types'
import { PropertyCard } from '@/components/properties/property-card'
import { HowWeHelp } from '@/components/home/how-we-help'
import { Button } from '@/components/ui/button'
import styles from '@/styles/home.module.css'

gsap.registerPlugin(ScrollTrigger)

/* ─── Search Bar ─── */
function SearchBar() {
  const router = useRouter()
  const [type, setType] = useState('')
  const [state, setState] = useState('')

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (type) params.set('type', type)
    if (state) params.set('state', state)
    router.push(`/properties?${params.toString()}`)
  }

  return (
    <div className={styles.searchbar}>
      <div className={styles.searchbarFields}>
        <label className={styles.sbField}>
          <span className={styles.sbLabel}>Property type</span>
          <div className={styles.sbInput}>
            <HomeIcon size={16} />
            <select value={type} onChange={e => setType(e.target.value)}>
              <option value="">All types</option>
              <option value="house">House</option>
              <option value="land">Land</option>
            </select>
          </div>
        </label>
        <label className={styles.sbField}>
          <span className={styles.sbLabel}>State</span>
          <div className={styles.sbInput}>
            <MapPin size={16} />
            <select value={state} onChange={e => setState(e.target.value)}>
              <option value="">Anywhere in Nigeria</option>
              {NIGERIAN_STATES.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </label>
        <button className={styles.sbGo} onClick={handleSearch} aria-label="Search">
          <Search size={20} />
          <span>Search properties</span>
        </button>
      </div>
    </div>
  )
}

/* ─── Data ─── */
const locations = [
  { city: 'Lagos', sub: 'Lekki \u00b7 Ikoyi \u00b7 VI \u00b7 Ikeja' },
  { city: 'Abuja', sub: 'Maitama \u00b7 Asokoro \u00b7 Wuse' },
  { city: 'Port Harcourt', sub: 'GRA \u00b7 Trans-Amadi' },
  { city: 'Ibadan', sub: 'Bodija \u00b7 Jericho' },
  { city: 'Enugu', sub: 'GRA \u00b7 Independence Layout' },
  { city: 'Kano', sub: 'Nassarawa \u00b7 Bompai' },
]

const whyBenefits: [string, string, string][] = [
  ['shield', 'Listed by the owner or developer', 'You deal with the person who actually owns the property \u2014 no agent chain.'],
  ['chat', 'Talk directly on WhatsApp', 'Message the seller from any listing and ask your questions in your own words.'],
  ['sparkle', 'Built for your phone', 'Browse, compare and enquire from anywhere in Nigeria or the diaspora.'],
]

function whyIcon(name: string) {
  switch (name) {
    case 'shield': return <Shield size={20} />
    case 'chat': return <MessageCircle size={20} />
    case 'sparkle': return <Sparkles size={20} />
    default: return null
  }
}

const blogGradient = 'linear-gradient(135deg, #1e1a18, #13100e)'

/* ─── Home ─── */
export default function Home() {
  const router = useRouter()
  const [properties, setProperties] = useState<(Property & { property_media?: PropertyMedia[] })[]>([])
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const whyMediaRef = useRef<HTMLDivElement>(null)
  const whyFloatRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const supabase = createClient()

    const fetchData = async () => {
      try {
        const [propRes, blogRes] = await Promise.all([
          supabase
            .from('properties')
            .select('*, property_media(*), seller:profiles(whatsapp_number, company_name, username)')
            .eq('status', 'active')
            .eq('is_deleted', false)
            .limit(6)
            .order('created_at', { ascending: false }),
          supabase
            .from('blog_posts')
            .select('*')
            .eq('status', 'published')
            .eq('is_deleted', false)
            .limit(3)
            .order('published_at', { ascending: false }),
        ])
        if (propRes.data) setProperties(propRes.data as (Property & { property_media?: PropertyMedia[] })[])
        if (blogRes.data) setPosts(blogRes.data)
      } catch (e) {
        console.error('Home fetch error:', e)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  useEffect(() => {
    if (!whyMediaRef.current || !whyFloatRef.current) return
    gsap.fromTo(
      whyFloatRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: whyMediaRef.current, start: 'top 80%' } }
    )
  }, [])

  return (
    <>
      {/* ═══════ HERO ═══════ */}
      <section className={styles.hero}>
        <div className={styles.heroBg}>
          <div className={styles.heroScrim} />
        </div>
        <div className={`wrap ${styles.heroInner}`}>
          <p className={`${styles.eyebrow} ${styles.heroEyebrow}`}>StrongTower Holdings · Nigeria</p>
          <h1 className={`${styles.display} ${styles.heroTitle}`}>
            Building <em>Legacies</em>,<br />one property at a time
          </h1>
          <p className={styles.heroSub}>
            Where trust meets opportunity — a marketplace built for the way Nigeria buys and sells real estate. No agents, no middlemen, no noise.
          </p>
          <SearchBar />
          <p className={styles.heroTrust}>
            Straight from owners and developers across Nigeria
          </p>
        </div>
        <div className={styles.heroScroll} aria-hidden="true">
          <span className={styles.heroScrollDot} />
        </div>
      </section>

      {/* ═══════ FEATURED ═══════ */}
      <section className={styles.section} id="featured">
        <div className="wrap">
          <div className={styles.secHead}>
            <div>
              <p className={styles.eyebrow}>Handpicked</p>
              <h2 className={`${styles.display} ${styles.secHeadTitle}`}>Featured homes worth the journey</h2>
            </div>
            <Button variant="ghost" onClick={() => router.push('/properties')}>
              View all properties <ArrowRight size={18} />
            </Button>
          </div>
          {loading ? (
            <div className={styles.featuredGrid}>
              {[1, 2, 3].map(i => (
                <div key={i} style={{ aspectRatio: '4/3', borderRadius: 'var(--radius-lg)', background: 'var(--color-surface)' }} />
              ))}
            </div>
          ) : (
            <div className={styles.featuredGrid}>
              {properties.map(p => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════ HOW WE CAN HELP ═══════ */}
      <HowWeHelp />

      {/* ═══════ LOCATIONS ═══════ */}
      <section className={`${styles.section} ${styles.sectionTight} ${styles.locSection}`} id="locations">
        <div className="wrap">
          <div className={styles.secHead}>
            <div>
              <p className={styles.eyebrow}>Explore Nigeria</p>
              <h2 className={`${styles.display} ${styles.secHeadTitle}`}>Find your city</h2>
            </div>
          </div>
          <div className={styles.locGrid}>
            {locations.map((l) => (
              <div key={l.city} className={styles.locTile}>
                <button onClick={() => router.push(`/properties?state=${encodeURIComponent(l.city)}`)} className={styles.locBtn}>
                  <div className={styles.locBg} />
                  <div className={styles.locScrim} />
                  <div className={styles.locContent}>
                    <h3>{l.city}</h3>
                    <p className={styles.locSub}>{l.sub}</p>
                    <span className={styles.locCount}>
                      Browse homes & land <ArrowUpRight size={15} />
                    </span>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ WHY US ═══════ */}
      <section className={styles.section} id="why">
        <div className={`wrap ${styles.whyGrid}`}>
          <div className={styles.whyMedia} ref={whyMediaRef}>
            <Image src="/image/coolhouse.avif" alt="Modern Nigerian home" fill sizes="(max-width: 900px) 100vw, 50vw" className={styles.whyImg} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(12,11,10,0.7), rgba(12,11,10,0.05) 50%)' }} />
            <div className={styles.whyFloat} ref={whyFloatRef}>
              <span className={styles.whyFloatBadge}>
                <Shield size={14} /> Direct listing
              </span>
              <p>Owner or developer · No agent chain · WhatsApp contact</p>
            </div>
          </div>
          <div>
            <p className={styles.eyebrow}>The StrongTower advantage</p>
            <h2 className={styles.display} style={{ fontSize: 'clamp(2rem,4vw,3.2rem)', margin: '12px 0 8px' }}>
              Rooted in trust, built for <em>Nigeria</em>
            </h2>
            <p className={styles.lead}>
              Every listing is posted by the owner or developer, so you can talk to the person behind the property and move at your own pace.
            </p>
            <div className={styles.whyList}>
              {whyBenefits.map(([ic, h, b], i) => (
                <div key={i} className={styles.whyItem}>
                  <span className={styles.whyIc}>{whyIcon(ic)}</span>
                  <div>
                    <h4>{h}</h4>
                    <p>{b}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ BLOG ═══════ */}
      <section className={styles.section} id="blog">
        <div className="wrap">
          <div className={styles.secHead}>
            <div>
              <p className={styles.eyebrow}>From the journal</p>
              <h2 className={`${styles.display} ${styles.secHeadTitle}`}>Know before you buy</h2>
            </div>
            <Button variant="ghost" onClick={() => router.push('/blog')}>
              All articles <ArrowRight size={18} />
            </Button>
          </div>
          {loading ? (
            <div className={styles.blogGrid}>
              {[1, 2, 3].map(i => (
                <div key={i} style={{ aspectRatio: '16/10', borderRadius: 'var(--radius-lg)', background: 'var(--color-surface)' }} />
              ))}
            </div>
          ) : posts.length > 0 ? (
            <div className={styles.blogGrid}>
              {posts.map(p => (
                <article key={p.id} className={styles.blogCard} onClick={() => router.push(`/blog/${p.slug}`)}>
                  <div className={styles.blogMedia}>
                    {p.cover_image_url ? (
                      <Image
                        src={p.cover_image_url}
                        alt=""
                        fill
                        sizes="(max-width: 900px) 100vw, 33vw"
                        className={styles.blogImage}
                      />
                    ) : (
                      <div style={{ width: '100%', height: '100%', background: blogGradient }} />
                    )}
                  </div>
                  <div className={styles.blogBody}>
                    <span className={styles.pill}>{p.category.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</span>
                    <h3>{p.title}</h3>
                    <span className={styles.blogRead}>
                      {estimateReadTime(p.content)} min read <ArrowUpRight size={14} />
                    </span>
                  </div>
                </article>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* ═══════ CTA ═══════ */}
      <section className={styles.ctaBand}>
        <div className={styles.ctaGlow} aria-hidden="true" />
        <div className={`wrap ${styles.ctaInner}`}>
          <div className={styles.ctaContent}>
            <p className={styles.eyebrow}>List with StrongTower</p>
            <h2 className={styles.display}>Your next chapter is a <em>listing</em> away</h2>
            <p>Put your property in front of buyers across Nigeria and the diaspora. Listing is free — your legacy starts here.</p>
            <div className={styles.ctaActions}>
              <Button variant="primary" size="lg" onClick={() => router.push('/register')}>
                List your property
              </Button>
              <button className={styles.ctaGhost} onClick={() => router.push('/properties')}>
                Browse properties
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
