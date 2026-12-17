'use client'

import Link from 'next/link'
import Image from 'next/image'
import { MapPin, MessageCircle, Play } from 'lucide-react'
import { Property, PropertyMedia } from '@/lib/types'
import { formatPriceRange, formatLandSize, generateWhatsAppLink } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import styles from '@/styles/property-card.module.css'

interface PropertyCardProps {
  property: Property & {
    property_media?: PropertyMedia[]
  }
}

export function PropertyCard({ property }: PropertyCardProps) {
  const activeMedia = (property.property_media ?? []).filter((m) => !m.is_deleted)
  const coverMedia = activeMedia.find((m) => m.media_type === 'image') || activeMedia[0]
  const isVideo = coverMedia?.media_type === 'video'
  const imageUrl = coverMedia?.media_url || '/placeholder-property.svg'
  const whatsappNumber = property.seller?.whatsapp_number?.replace(/\D/g, '') || ''
  const whatsappLink = whatsappNumber
    ? generateWhatsAppLink(whatsappNumber, property.title, property.id)
    : null

  const location = [property.city || property.lga, property.state].filter(Boolean).join(', ') || property.state

  const area = property.features?.land_size
    ? property.features.land_size_unit
      ? formatLandSize(property.features.land_size, property.features.land_size_unit)
      : `${property.features.land_size.toLocaleString()} sqm`
    : ''

  const specs: string[] = []
  if (property.property_type === 'house') {
    const bedrooms = property.features?.bedroom_category
      ? `${property.features.bedroom_category.replace('_plus', '+')} Beds`
      : property.features?.bedrooms
        ? `${property.features.bedrooms} Beds`
        : null
    if (bedrooms) specs.push(bedrooms)
    if (area) {
      specs.push(area)
    } else if (property.features?.bathrooms) {
      specs.push(`${property.features.bathrooms} Baths`)
    }
  } else if (area) {
    specs.push(area)
  }
  const meta = specs.join(' · ')

  return (
    <div className={styles.card}>
      <Link href={`/properties/${property.id}`} className={styles.imageWrap}>
        {isVideo ? (
          <div className={styles.videoWrap}>
            <video src={imageUrl} muted preload="metadata" className={styles.video} />
            <div className={styles.playBadge}>
              <Play size={18} fill="currentColor" />
            </div>
          </div>
        ) : (
          <Image
            src={imageUrl}
            alt={property.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={styles.image}
          />
        )}
        <div className={styles.badgeWrap}>
          <Badge variant={property.property_type === 'house' ? 'typeHouse' : 'typeLand'}>
            {property.property_type === 'house' ? 'House' : 'Land'}
          </Badge>
        </div>
      </Link>

      <div className={styles.content}>
        <Link href={`/properties/${property.id}`} className={styles.titleLink}>
          <h3 className={styles.title}>{property.title}</h3>
        </Link>
        <p className={styles.location}>
          <MapPin size={14} aria-hidden="true" />
          {location}
        </p>

        <div className={styles.priceRow}>
          <span className={styles.price}>{formatPriceRange(property.price_min, property.price_max)}</span>
          {meta && <span className={styles.meta}>{meta}</span>}
        </div>

        {whatsappLink ? (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.whatsappBtn}
            onClick={(e) => e.stopPropagation()}
          >
            <MessageCircle size={17} aria-hidden="true" />
            Contact Seller
          </a>
        ) : (
          <Link href={`/properties/${property.id}`} className={styles.whatsappBtn}>
            View details
          </Link>
        )}
      </div>
    </div>
  )
}
