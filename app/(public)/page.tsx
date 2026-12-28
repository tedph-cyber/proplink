'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ChevronDown, MapPin, Shield, Tag, ArrowRight, ArrowUpRight,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { NIGERIAN_STATES } from '@/lib/constants'
import type { Property, PropertyMedia, BlogPost } from '@/lib/types'
import { PropertyCard } from '@/components/properties/property-card'
import { HowWeHelp } from '@/components/home/how-we-help'
import styles from '@/styles/home.module.css'

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80'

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
      <label className={styles.sbField}>
        <span className={styles.sbLabel}>Property type</span>
        <span className={styles.sbSelect}>
          <select value={type} onChange={e => setType(e.target.value)}>
            <option value="">All types</option>
            <option value="house">House</option>
            <option value="land">Land</option>
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </span>
      </label>
      <label className={styles.sbField}>
        <span className={styles.sbLabel}>State</span>
        <span className={styles.sbSelect}>
          <select value={state} onChange={e => setState(e.target.value)}>
            <option value="">Anywhere in Nigeria</option>
            {NIGERIAN_STATES.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </span>
      </label>
      <button className={styles.sbGo} onClick={handleSearch}>
        Search properties
      </button>
    </div>
  )
}

/* ─── Data ─── */
const FEATURED_STATES = [
  { label: 'Lagos', value: 'Lagos' },
  { label: 'FCT Abuja', value: 'FCT' },
  { label: 'Rivers', value: 'Rivers' },
  { label: 'Oyo', value: 'Oyo' },
  { label: 'Kano', value: 'Kano' },
  { label: 'Enugu', value: 'Enugu' },
]

const WHY_BENEFITS = [
  {
    Icon: Shield,
    title: 'Direct owner contact',
    body: 'Message the owner or developer straight on WhatsApp — no agents or middlemen in between.',
  },
  {
    Icon: MapPin,
    title: 'Nationwide coverage',
    body: 'Houses and land listed across Nigeria, from Lagos and Abuja to Port Harcourt, Kano and beyond.',
  },
  {
    Icon: Tag,
    title: 'Free to list',
    body: 'Owners publish listings at no cost — no listing fees and no commission on a sale.',
  },
]

function formatCategory(category: string) {
  return category.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

/* ─── Home ─── */
export default function Home() {
  const router = useRouter()
  const [properties, setProperties] = useState<(Property & { property_media?: PropertyMedia[] })[]>([])
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [liveStats, setLiveStats] = useState<{ count: number; states: number } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    const fetchData = async () => {
      try {
        const [propRes, blogRes, activeRes] = await Promise.all([
          supabase
            .from('properties')
            .select('*, property_media(*), seller:profiles(whatsapp_number, company_name, username)')
            .eq('status', 'active')
            .eq('is_deleted', false)
            .limit(3)
            .order('created_at', { ascending: false }),
          supabase
            .from('blog_posts')
            .select('*')
            .eq('status', 'published')
            .eq('is_deleted', false)
            .limit(3)
            .order('published_at', { ascending: false }),
          supabase
            .from('properties')
            .select('state')
            .eq('status', 'active')
            .eq('is_deleted', false),
        ])
        if (propRes.data) setProperties(propRes.data as (Property & { property_media?: PropertyMedia[] })[])
        if (blogRes.data) setPosts(blogRes.data)
        if (activeRes.data && activeRes.data.length > 0) {
          const states = new Set(
            activeRes.data
              .map((row: { state?: string | null }) => row.state?.trim())
              .filter(Boolean)
          )
          setLiveStats({ count: activeRes.data.length, states: states.size })
        }
      } catch (e) {
        console.error('Home fetch error:', e)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  return (
    <>
      {/* ═══════ HERO ═══════ */}
      <section className={styles.hero}>
        <div className={`wrap ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <h1 className={`${styles.display} ${styles.heroTitle}`}>
              Building <em>legacies</em>, one property at a time
            </h1>
            <p className={styles.heroSub}>
              Nigerian homes and land, connected directly to property owners on WhatsApp.
              No middlemen, no signup required.
            </p>
            <SearchBar />
            <p className={styles.heroTrust}>
              {liveStats && (
                <>
                  <strong>
                    {liveStats.count} active {liveStats.count === 1 ? 'listing' : 'listings'} across{' '}
                    {liveStats.states} {liveStats.states === 1 ? 'state' : 'states'}
                  </strong>
                  <span aria-hidden="true"> &middot; </span>
                </>
              )}
              Browse freely &middot; Contact owners directly on WhatsApp &middot; No agents
            </p>
          </div>

          <div className={styles.heroMedia}>
            <Image
              src={HERO_IMAGE}
              alt="Modern home at dusk with warm interior lighting"
              fill
              priority
              sizes="(max-width: 960px) 100vw, 45vw"
              className={styles.heroImg}
            />
            <span className={styles.heroBadge}>
              <Shield size={14} aria-hidden="true" />
              Direct from owners
            </span>
          </div>
        </div>
      </section>

      {/* ═══════ FEATURED ═══════ */}
      <section className={styles.section} id="featured">
        <div className="wrap">
          <div className={styles.secHead}>
            <div>
              <p className={styles.eyebrow}>Handpicked</p>
              <h2 className={`${styles.display} ${styles.secHeadTitle}`}>Featured properties</h2>
            </div>
            <Link href="/properties" className={styles.secLink}>
              View all properties <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {loading ? (
            <div className={styles.featuredGrid}>
              {[1, 2, 3].map(i => (
                <div key={i} className={styles.skeleton} />
              ))}
            </div>
          ) : properties.length > 0 ? (
            <div className={styles.featuredGrid}>
              {properties.map(p => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <p>No listings yet — be the first to list a property.</p>
              <button className={styles.ctaGhost} onClick={() => router.push('/register')}>
                List your property
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ═══════ HOW WE CAN HELP ═══════ */}
      <HowWeHelp />

      {/* ═══════ EXPLORE BY STATE ═══════ */}
      <section className={`${styles.section} ${styles.divided}`} id="states">
        <div className="wrap">
          <div className={styles.secHead}>
            <div>
              <p className={styles.eyebrow}>Explore Nigeria</p>
              <h2 className={`${styles.display} ${styles.secHeadTitle}`}>Explore by state</h2>
            </div>
            <Link href="/properties" className={styles.secLink}>
              Browse listings <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className={styles.stateGrid}>
            {FEATURED_STATES.map(s => (
              <Link
                key={s.value}
                href={`/properties?state=${encodeURIComponent(s.value)}`}
                className={styles.stateCard}
              >
                <span className={styles.stateTop}>
                  <span className={styles.stateName}>{s.label}</span>
                  <ArrowUpRight size={18} className={styles.stateArrow} aria-hidden="true" />
                </span>
                <span className={styles.stateLink}>
                  Browse listings <ArrowRight size={14} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ WHY US ═══════ */}
      <section className={`${styles.section} ${styles.divided}`} id="why">
        <div className={`wrap ${styles.whyGrid}`}>
          <div className={styles.whyMedia}>
            <Image
              src="/image/coolhouse.avif"
              alt="Modern home with a swimming pool"
              fill
              sizes="(max-width: 960px) 100vw, 46vw"
              className={styles.whyImg}
            />
          </div>
          <div className={styles.whyCopy}>
            <h2 className={`${styles.display} ${styles.whyTitle}`}>
              Rooted in trust, built for Nigeria
            </h2>
            <p className={styles.lead}>
              We stripped away the noise of traditional real estate. StrongTower Holdings
              connects you directly with property owners and developers — message them on
              WhatsApp and move at your own pace.
            </p>
            <div className={styles.whyList}>
              {WHY_BENEFITS.map(({ Icon, title, body }) => (
                <div key={title} className={styles.whyItem}>
                  <span className={styles.whyIc} aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <div>
                    <h4>{title}</h4>
                    <p>{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ BLOG ═══════ */}
      <section className={`${styles.section} ${styles.divided}`} id="blog">
        <div className="wrap">
          <div className={styles.secHead}>
            <div>
              <p className={styles.eyebrow}>The foundation</p>
              <h2 className={`${styles.display} ${styles.secHeadTitle}`}>Know before you buy</h2>
            </div>
            <Link href="/blog" className={styles.secLink}>
              All articles <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {loading ? (
            <div className={styles.blogGrid}>
              {[1, 2, 3].map(i => (
                <div key={i} className={`${styles.skeleton} ${styles.skeletonTall}`} />
              ))}
            </div>
          ) : posts.length > 0 ? (
            <div className={styles.blogGrid}>
              {posts.map(p => (
                <Link key={p.id} href={`/blog/${p.slug}`} className={styles.blogCard}>
                  <span className={styles.blogCat}>{formatCategory(p.category)}</span>
                  <h3 className={styles.blogTitle}>{p.title}</h3>
                  <span className={styles.blogRead}>
                    Read article <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* ═══════ CTA ═══════ */}
      <section className={`${styles.section} ${styles.divided} ${styles.ctaSection}`}>
        <div className="wrap">
          <div className={styles.ctaPanel}>
            <div className={styles.ctaCopy}>
              <h2 className={styles.display}>
                Your next chapter is a <em>listing</em> away
              </h2>
              <p>
                List your property in minutes or browse homes and land across Nigeria —
                no account needed to browse.
              </p>
            </div>
            <div className={styles.ctaActions}>
              <button className={styles.ctaPrimary} onClick={() => router.push('/register')}>
                List your property
              </button>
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
