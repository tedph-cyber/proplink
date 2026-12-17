import { createClient } from "@/lib/supabase/server"
import { Property, PropertyMedia } from "@/lib/types"
import { PropertyCard } from "@/components/properties/property-card"
import { PropertiesToolbar } from "@/components/properties/properties-toolbar"
import styles from "@/styles/properties.module.css"

export const metadata = {
  title: "Browse Properties",
  description: "Browse all available houses and land for sale across Nigeria",
  openGraph: { title: "Browse Properties — StrongTower Holdings", description: "Browse all available houses and land for sale across Nigeria" },
  twitter: { card: 'summary_large_image' as const, title: "Browse Properties — StrongTower Holdings", description: "Browse all available houses and land for sale across Nigeria" },
}

const CATEGORY_LABELS: Record<string, string> = {
  'new-builds': 'New Builds',
  'houses-rent': 'Houses & Apartments For Rent',
  'houses-sale': 'Houses & Apartments For Sale',
  'short-let': 'Short Let',
  'land-rent': 'Land & Plots for Rent',
  'land-sale': 'Land & Plots For Sale',
  'event-centres': 'Event Centres, Venues & Workstations',
  'commercial-rent': 'Commercial Property For Rent',
  'commercial-sale': 'Commercial Property For Sale',
}

type SearchParams = {
  type?: string
  state?: string
  sort?: string
  cat?: string
  q?: string
}

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const supabase = await createClient()
  const params = await searchParams

  let query = supabase
    .from("properties")
    .select(`*, property_media(*), seller:profiles(whatsapp_number, company_name, username)`)
    .eq("status", "active")
    .eq("is_deleted", false)

  const activeCat = params.cat && CATEGORY_LABELS[params.cat] ? params.cat : undefined
  const activeType = params.type === "house" || params.type === "land" ? params.type : undefined

  if (activeCat) {
    query = query.eq("listing_category", activeCat)
  } else if (activeType) {
    query = query.eq("property_type", activeType)
  }

  if (params.state) {
    query = query.eq("state", params.state)
  }

  const search = (params.q || "")
    .trim()
    .slice(0, 80)
    .replace(/[%_*,()"\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim()

  if (search) {
    const pattern = `%${search}%`
    query = query.or(
      `title.ilike.${pattern},city.ilike.${pattern},lga.ilike.${pattern},state.ilike.${pattern}`
    )
  }

  const sortBy =
    params.sort === "price-asc" || params.sort === "price-desc"
      ? params.sort
      : "newest"
  switch (sortBy) {
    case "price-asc":
      query = query.order("price_min", { ascending: true, nullsFirst: false })
      break
    case "price-desc":
      query = query.order("price_min", { ascending: false, nullsFirst: false })
      break
    case "newest":
    default:
      query = query.order("created_at", { ascending: false })
      break
  }

  const { data: properties, error } = await query

  if (error) {
    console.error("Error fetching properties:", error)
  }

  const typedProperties = properties as
    | (Property & { property_media: PropertyMedia[] })[]
    | null

  const list = typedProperties || []

  const displayTitle = activeCat
    ? CATEGORY_LABELS[activeCat]
    : activeType === "house"
      ? "Houses"
      : activeType === "land"
        ? "Land"
        : "All properties"

  const scope = params.state ? `in ${params.state}` : "across Nigeria"

  return (
    <div className={styles.page}>
      <div className={styles.headWrap}>
        <div className={styles.head}>
          <div>
            <p className={styles.eyebrow}>Property listings</p>
            <h1 className={styles.title}>{displayTitle}</h1>
          </div>
          <p className={styles.count}>
            {list.length} {list.length === 1 ? "property" : "properties"} {scope}
          </p>
        </div>
      </div>

      <PropertiesToolbar
        currentState={params.state}
        currentSort={sortBy}
      />

      <div className={styles.body}>
        {list.length === 0 ? (
          <div className={styles.empty}>
            <h3>No properties match your search</h3>
            <p>Try a different category or clear your filters</p>
          </div>
        ) : (
          <div className={styles.grid}>
            {list.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
