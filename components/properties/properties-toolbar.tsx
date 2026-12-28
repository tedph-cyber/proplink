'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { Search, ChevronDown, SlidersHorizontal } from 'lucide-react'
import { NIGERIAN_STATES } from '@/lib/constants'
import styles from '@/styles/properties.module.css'

const CATEGORIES = [
  { value: 'all', label: 'All' },
  { value: 'new-builds', label: 'New builds' },
  { value: 'houses-rent', label: 'Homes for rent' },
  { value: 'houses-sale', label: 'Homes for sale' },
  { value: 'short-let', label: 'Short let' },
  { value: 'land-rent', label: 'Land for rent' },
  { value: 'land-sale', label: 'Land for sale' },
  { value: 'event-centres', label: 'Event venues' },
  { value: 'commercial-rent', label: 'Commercial rent' },
  { value: 'commercial-sale', label: 'Commercial sale' },
] as const

const CATEGORY_TO_TYPE: Record<string, string | undefined> = {
  'new-builds': 'house',
  'houses-rent': 'house',
  'houses-sale': 'house',
  'short-let': 'house',
  'land-rent': 'land',
  'land-sale': 'land',
  'event-centres': 'house',
  'commercial-rent': 'house',
  'commercial-sale': 'house',
}

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
] as const

interface PropertiesToolbarProps {
  currentState?: string
  currentSort: string
}

export function PropertiesToolbar({ currentState, currentSort }: PropertiesToolbarProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')

  useEffect(() => {
    setQuery(searchParams.get('q') || '')
  }, [searchParams])

  const buildHref = useCallback(
    (updates: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString())
      Object.entries(updates).forEach(([k, v]) => {
        if (!v || v === 'all') {
          params.delete(k)
        } else {
          params.set(k, v)
        }
      })
      const qs = params.toString()
      return `/properties${qs ? `?${qs}` : ''}`
    },
    [searchParams]
  )

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    router.push(buildHref({ q: query.trim() || undefined }))
  }

  const handleCategory = (val: string) => {
    const type = val === 'all' ? undefined : CATEGORY_TO_TYPE[val]
    router.push(buildHref({ type, cat: val === 'all' ? undefined : val }))
  }

  const handleState = (val: string) => {
    router.push(buildHref({ state: val || undefined }))
  }

  const handleSort = (val: string) => {
    router.push(buildHref({ sort: val === 'newest' ? undefined : val }))
  }

  const activeCat = searchParams.get('cat') || 'all'

  return (
    <div className={styles.toolbar}>
      <div className={styles.toolbarInner}>
        <div className={styles.searchRow}>
          <form className={styles.searchBox} onSubmit={handleSearch} role="search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, city or LGA"
              aria-label="Search properties"
            />
          </form>

          <div className={styles.stateSel}>
            <select
              value={currentState || ''}
              onChange={(e) => handleState(e.target.value)}
              aria-label="Filter by state"
            >
              <option value="">All states</option>
              {NIGERIAN_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </div>
        </div>

        <div className={styles.cats}>
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              type="button"
              className={`${styles.catChip} ${activeCat === c.value ? styles.active : ''}`}
              onClick={() => handleCategory(c.value)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className={styles.sortRow}>
          <div className={styles.sort}>
            <SlidersHorizontal size={15} aria-hidden="true" />
            <span className={styles.sortLabel}>Sort</span>
            <select
              value={currentSort}
              onChange={(e) => handleSort(e.target.value)}
              aria-label="Sort properties"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  )
}
