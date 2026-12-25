import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import {
  MapPin, Bed, Bath, Ruler, MessageCircle, ArrowLeft, ArrowRight, Shield, Check,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Property, PropertyMedia, Profile } from '@/lib/types'
import { generateWhatsAppLink, formatPriceRange, formatLandSize, truncateText } from '@/lib/utils'
import { PropertyGallery } from '@/components/properties/property-gallery'
import { PropertyCard } from '@/components/properties/property-card'
import { MapWrapper } from '@/components/properties/map-wrapper'
import { ShareButton } from '@/components/properties/share-button'
import { ViewingRequest } from '@/components/properties/viewing-request'
import styles from '@/styles/property-detail.module.css'

interface PropertyPageProps {
  params: Promise<{ id: string }>
}

type PropertyWithRelations = Property & {
  property_media: PropertyMedia[] | null
  profiles: Profile | null
}

async function getProperty(id: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('properties')
    .select(`*, property_media(*), profiles(*)`)
    .eq('id', id)
    .eq('is_deleted', false)
    .single()

  if (error || !data) return null
  return data as unknown as PropertyWithRelations
}

export async function generateMetadata({ params }: PropertyPageProps): Promise<Metadata> {
  const { id } = await params
  const property = await getProperty(id)
  if (!property) return { title: 'Property Not Found' }

  const images = (property.property_media || []).filter((m) => m.media_type === 'image' && !m.is_deleted)
  const coverImage = images[0]
  const location = [property.city, property.lga, property.state].filter(Boolean).join(', ')

  return {
    title: property.title,
    description: truncateText(property.description, 160),
    openGraph: {
      title: `${property.title} — ${property.property_type === 'house' ? 'House' : 'Land'} in ${location}`,
      description: truncateText(property.description, 160),
      url: `https://strongtowerholdings.com.ng/properties/${id}`,
      images: coverImage ? [{ url: coverImage.media_url, width: 1200, height: 630 }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: property.title,
      description: truncateText(property.description, 160),
      images: coverImage ? [coverImage.media_url] : [],
    },
  }
}

interface ContactCardProps {
  seller: Profile | null
  ownerName: string
  ownerMeta: string
  whatsappLink: string | null
  propertyId: string
  propertyTitle: string
  sellerPhone: string
}

function ContactCard({
  seller,
  ownerName,
  ownerMeta,
  whatsappLink,
  propertyId,
  propertyTitle,
  sellerPhone,
}: ContactCardProps) {
  return (
    <div className={styles.contactCard}>
      <div className={styles.contactOwner}>
        <div className={styles.contactAvatar}>
          {seller?.avatar_url ? (
            <Image
              src={seller.avatar_url}
              alt={ownerName}
              fill
              sizes="46px"
              className={styles.contactAvatarImg}
            />
          ) : (
            <span aria-hidden="true">{ownerName.charAt(0).toUpperCase()}</span>
          )}
        </div>
        <div>
          <strong className={styles.contactOwnerName}>{ownerName}</strong>
          <span className={styles.contactOwnerMeta}>{ownerMeta}</span>
        </div>
      </div>

      {whatsappLink ? (
        <>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.contactWa}
          >
            <MessageCircle size={19} aria-hidden="true" />
            Contact Seller
          </a>
          <ViewingRequest
            propertyId={propertyId}
            propertyTitle={propertyTitle}
            sellerPhone={sellerPhone}
          />
        </>
      ) : (
        <span className={styles.contactUnavailable}>
          <MessageCircle size={19} aria-hidden="true" />
          Contact details unavailable
        </span>
      )}

      <div className={styles.contactSafe}>
        <Shield size={16} aria-hidden="true" />
        <p>
          Never pay before inspecting. Meet the seller and confirm the property and its
          documents before any payment.
        </p>
      </div>
    </div>
  )
}

export default async function PropertyPage({ params }: PropertyPageProps) {
  const { id } = await params
  const property = await getProperty(id)
  if (!property) notFound()

  const media = (property.property_media || []).filter((m) => !m.is_deleted)
  const seller = property.profiles
  const whatsappNumber = seller?.whatsapp_number?.replace(/\D/g, '') || ''
  const whatsappLink = whatsappNumber
    ? generateWhatsAppLink(whatsappNumber, property.title, property.id)
    : null

  const locationParts = [property.city, property.lga, property.state, property.country].filter(Boolean)

  interface Fact { icon: React.ReactNode; value: string; label: string }
  const facts: Fact[] = []
  if (property.property_type === 'house') {
    const bedroomCount = property.features?.bedroom_category
      ? property.features.bedroom_category.replace('_plus', '+')
      : property.features?.bedrooms
        ? `${property.features.bedrooms}`
        : null
    if (bedroomCount) facts.push({ icon: <Bed size={20} />, value: bedroomCount, label: 'Bedrooms' })
    if (property.features?.bathrooms) {
      facts.push({ icon: <Bath size={20} />, value: `${property.features.bathrooms}`, label: 'Bathrooms' })
    }
  }
  if (property.features?.land_size) {
    const area = property.features.land_size_unit
      ? formatLandSize(property.features.land_size, property.features.land_size_unit)
      : `${property.features.land_size.toLocaleString()} sqm`
    facts.push({
      icon: <Ruler size={20} />,
      value: area,
      label: property.property_type === 'house' ? 'Land area' : 'Plot size',
    })
  }

  const ownerName = seller?.company_name || seller?.username || 'Property owner'
  const ownerMeta = seller?.company_name && seller?.username
    ? `@${seller.username}`
    : seller?.seller_type === 'developer'
      ? 'Developer'
      : seller?.seller_type === 'agent'
        ? 'Agent'
        : seller?.username
          ? `@${seller.username}`
          : 'Listed on StrongTower'

  const features = property.features?.additional_features?.filter(Boolean) || []

  const supabase = await createClient()
  const safeState = property.state.replace(/[(),."\\]/g, ' ').trim()
  const similarFilter = safeState
    ? `state.eq.${safeState},property_type.eq.${property.property_type}`
    : `property_type.eq.${property.property_type}`
  const { data: similar } = await supabase
    .from('properties')
    .select(`*, property_media(*)`)
    .eq('status', 'active')
    .eq('is_deleted', false)
    .neq('id', property.id)
    .or(similarFilter)
    .limit(3)
    .order('created_at', { ascending: false })

  return (
    <main className={styles.page}>
      <div className={styles.wrap}>
        <div className={styles.topBar}>
          <Link href="/properties" className={styles.back}>
            <ArrowLeft size={17} aria-hidden="true" />
            Properties
          </Link>
          <ShareButton title={property.title} />
        </div>

        <PropertyGallery media={media} title={property.title} />

        <div className={styles.layout}>
          <div>
            <div className={styles.titleRow}>
              <div className={styles.tags}>
                <span className={styles.typeBadge}>
                  {property.property_type === 'house' ? 'House' : 'Land'}
                </span>
              </div>
              <h1 className={styles.title}>{property.title}</h1>
              <p className={styles.location}>
                <MapPin size={16} aria-hidden="true" />
                {locationParts.join(', ')}
              </p>
            </div>

            <div className={styles.priceBlock}>
              <span className={styles.priceLabel}>Asking price</span>
              <div className={styles.price}>
                {formatPriceRange(property.price_min, property.price_max)}
              </div>
            </div>

            {facts.length > 0 && (
              <div className={styles.facts}>
                {facts.map((f) => (
                  <div key={f.label} className={styles.fact}>
                    <span className={styles.factIcon} aria-hidden="true">{f.icon}</span>
                    <span className={styles.factValue}>{f.value}</span>
                    <span className={styles.factLabel}>{f.label}</span>
                  </div>
                ))}
              </div>
            )}

            <div className={styles.inlineContact}>
              <ContactCard
                seller={seller}
                ownerName={ownerName}
                ownerMeta={ownerMeta}
                whatsappLink={whatsappLink}
                propertyId={property.id}
                propertyTitle={property.title}
                sellerPhone={whatsappNumber}
              />
            </div>

            {property.description && (
              <section className={styles.section}>
                <h2>About this property</h2>
                <p className={styles.description}>{property.description}</p>
              </section>
            )}

            {features.length > 0 && (
              <section className={styles.section}>
                <h2>Amenities &amp; specifications</h2>
                <div className={styles.amenGrid}>
                  {features.map((f, i) => (
                    <div key={`${f}-${i}`} className={styles.amen}>
                      <Check size={17} aria-hidden="true" />
                      {f}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className={styles.section}>
              <div className={styles.sectionHead}>
                <h2>Location</h2>
                <span className={styles.sectionMeta}>
                  {[property.city || property.lga, property.state].filter(Boolean).join(', ')}
                </span>
              </div>
              {property.latitude != null && property.longitude != null ? (
                <MapWrapper
                  lat={Number(property.latitude)}
                  lng={Number(property.longitude)}
                  label={property.title}
                />
              ) : (
                <div className={styles.map}>
                  <MapPin size={26} aria-hidden="true" />
                  <span>{locationParts.join(', ')}</span>
                </div>
              )}
              <p className={styles.mapNote}>
                Exact location shared with serious enquirers after first contact, for the owner&apos;s privacy and safety.
              </p>
            </section>
          </div>

          <aside className={styles.sidebar}>
            <ContactCard
              seller={seller}
              ownerName={ownerName}
              ownerMeta={ownerMeta}
              whatsappLink={whatsappLink}
              propertyId={property.id}
              propertyTitle={property.title}
              sellerPhone={whatsappNumber}
            />
          </aside>
        </div>

        {similar && similar.length > 0 && (
          <section className={styles.similar}>
            <div className={styles.similarHead}>
              <h2>Similar properties</h2>
              <Link
                href={`/properties?state=${encodeURIComponent(property.state)}`}
                className={styles.similarLink}
              >
                View all <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <div className={styles.similarGrid}>
              {(similar as (Property & { property_media?: PropertyMedia[] })[]).map((s) => (
                <PropertyCard key={s.id} property={s} />
              ))}
            </div>
          </section>
        )}
      </div>

      <div className={styles.mobileContact}>
        <div>
          <span className={styles.mcLabel}>Price</span>
          <div className={styles.mcPrice}>
            {formatPriceRange(property.price_min, property.price_max)}
          </div>
        </div>
        {whatsappLink ? (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.mcBtn}
          >
            <MessageCircle size={18} aria-hidden="true" />
            Contact
          </a>
        ) : (
          <span className={styles.mcUnavailable}>Contact unavailable</span>
        )}
      </div>
    </main>
  )
}
