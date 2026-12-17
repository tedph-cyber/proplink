'use client'

import Link from 'next/link'
import Image from 'next/image'
import { MapPin, Bed, Bath, Ruler, MessageCircle, Play } from 'lucide-react'
import { Property, PropertyMedia } from '@/lib/types'
import { formatPriceRange, formatLocation, getBedroomLabel, formatLandSize } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { generateWhatsAppLink } from '@/lib/utils'
import styles from '@/styles/property-card.module.css'

interface PropertyCardProps {
  property: Property & {
    property_media?: PropertyMedia[]
  }
}

export function PropertyCard({ property }: PropertyCardProps) {
  const coverMedia = property.property_media?.find(m => m.media_type === 'image') || property.property_media?.[0]
  const isVideo = coverMedia?.media_type === 'video'
  const imageUrl = coverMedia?.media_url || '/placeholder-property.svg'
  const whatsappNumber = property.seller?.whatsapp_number?.replace(/\D/g, '') || ''
  const whatsappLink = whatsappNumber
    ? generateWhatsAppLink(whatsappNumber, property.title, property.id)
    : null

  return (
    <div className={styles.card}>
      <Link href={`/properties/${property.id}`} className={styles.imageWrap}>
        {isVideo ? (
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            <video src={imageUrl} muted preload="metadata" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <div style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(0,0,0,0.2)',
              pointerEvents: 'none',
            }}>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.9)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <Play size={18} fill="var(--color-text)" color="var(--color-text)" style={{ marginLeft: 2 }} />
              </div>
            </div>
          </div>
        ) : (
          <Image
            src={imageUrl}
            alt={property.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        )}
        <div className={styles.badgeWrap}>
          <Badge variant={property.property_type === 'house' ? 'typeHouse' : 'typeLand'}>
            {property.property_type === 'house' ? 'House' : 'Land'}
          </Badge>
        </div>
      </Link>

      <div className={styles.content}>
        <Link href={`/properties/${property.id}`}>
          <h3 className={styles.title}>{property.title}</h3>
        </Link>
        <p className={styles.location}>
          <span>
            <MapPin size={13} />
            {formatLocation(property.city || '', property.state)}
          </span>
        </p>

        {property.property_type === 'house' && property.features && (
          <div className={styles.specs}>
            {(property.features.bedroom_category || property.features.bedrooms) && (
              <span>
                <Bed size={15} />
                {property.features.bedroom_category
                  ? getBedroomLabel(property.features.bedroom_category)
                  : `${property.features.bedrooms} beds`}
              </span>
            )}
            {property.features.bathrooms && (
              <span>
                <Bath size={15} />
                {property.features.bathrooms} baths
              </span>
            )}
            {property.features.land_size && (
              <span>
                <Ruler size={15} />
                {property.features.land_size_unit
                  ? formatLandSize(property.features.land_size, property.features.land_size_unit)
                  : `${property.features.land_size} sqm`}
              </span>
            )}
          </div>
        )}

        {property.property_type === 'land' && property.features?.land_size && (
          <div className={styles.specs}>
            <span>
              <Ruler size={15} />
              {property.features.land_size_unit
                ? formatLandSize(property.features.land_size, property.features.land_size_unit)
                : `${property.features.land_size} sqm`}
            </span>
          </div>
        )}

        <p className={styles.price}>{formatPriceRange(property.price_min, property.price_max)}</p>

        {whatsappLink ? (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.whatsappBtn}
            onClick={(e) => e.stopPropagation()}
          >
            <MessageCircle size={17} />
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
