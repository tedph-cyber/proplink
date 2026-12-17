/**
 * Core TypeScript types for StrongTower Holdings
 * Phase 0 - Foundation types
 */

// ==================== Auth & User Types ====================

export type UserRole = 'seller' | 'admin'
export type SellerType = 'individual' | 'agent' | 'developer'

export interface Profile {
  id: string
  role: UserRole
  seller_type?: SellerType
  company_name?: string | null
  whatsapp_number: string
  username?: string | null
  avatar_url?: string | null
  is_deleted?: boolean
  deleted_at?: string | null
  created_at: string
}

// ==================== Property Types ====================

export type PropertyType = 'house' | 'land'

export type ListingCategory =
  | 'new-builds'
  | 'houses-rent'
  | 'houses-sale'
  | 'short-let'
  | 'land-rent'
  | 'land-sale'
  | 'event-centres'
  | 'commercial-rent'
  | 'commercial-sale'

// House categorization enums
export type HouseType = 
  | 'duplex' 
  | 'bungalow' 
  | 'flat' 
  | 'terrace' 
  | 'detached' 
  | 'semi_detached' 
  | 'townhouse' 
  | 'cottage'

export type BedroomCategory = '1' | '2' | '3' | '4' | '5_plus'

// Land categorization enums
export type LandSizeUnit = 'sqm' | 'sqft' | 'acres' | 'hectares' | 'plots'

export interface PropertyFeatures {
  // House-specific
  house_types?: HouseType[]
  bedroom_category?: BedroomCategory
  
  // Land-specific
  land_size_unit?: LandSizeUnit
  
  // Backward compatibility
  bedrooms?: number
  bathrooms?: number
  land_size?: number
  
  additional_features?: string[]
}

export interface Property {
  id: string
  seller_id: string
  title: string
  description: string
  property_type: PropertyType
  listing_category?: ListingCategory | null
  price_min: number
  price_max?: number | null
  country: string
  state: string
  lga: string | null
  city: string | null
  street?: string | null
  latitude?: number | null
  longitude?: number | null
  features: PropertyFeatures
  status: 'active' | 'sold' | 'inactive'
  is_deleted?: boolean
  deleted_at?: string | null
  created_at: string
  updated_at?: string
  
  // Relations (populated on fetch)
  seller?: Profile
  media?: PropertyMedia[]
}

export interface PropertyMedia {
  id: string
  property_id: string
  media_type: 'image' | 'video'
  media_url: string
  display_order?: number
  is_deleted?: boolean
  deleted_at?: string | null
  created_at: string
}

// ==================== Location Types ====================

export interface LocationHierarchy {
  country: string
  state: string
  lga: string
  city: string
}

// ==================== Filter & Search Types ====================

export interface PropertyFilters {
  property_type?: PropertyType
  price_min?: number
  price_max?: number
  country?: string
  state?: string
  lga?: string
  city?: string
  house_types?: HouseType[]
  bedroom_category?: BedroomCategory[]
  land_size_unit?: LandSizeUnit
  sort_by?: 'newest' | 'price_low' | 'price_high'
}

// ==================== Blog Types ====================

export type BlogPostStatus = 'draft' | 'published'
export type BlogCategory =
  | 'market-insights'
  | 'buyers-guide'
  | 'sellers-tips'
  | 'investment'
  | 'legal-finance'
  | 'neighborhood'

export const BLOG_CATEGORIES: { value: BlogCategory; label: string }[] = [
  { value: 'market-insights', label: 'Market Insights' },
  { value: 'buyers-guide', label: "Buyer's Guide" },
  { value: 'sellers-tips', label: 'Sellers Tips' },
  { value: 'investment', label: 'Investment' },
  { value: 'legal-finance', label: 'Legal & Finance' },
  { value: 'neighborhood', label: 'Neighborhood' },
]

export interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string
  cover_image_url: string | null
  category: BlogCategory
  tags: string[]
  status: BlogPostStatus
  author_id: string | null
  published_at: string | null
  is_deleted?: boolean
  deleted_at?: string | null
  created_at: string
  updated_at: string
  author?: Profile
}

// ==================== Database Types (Supabase) ====================

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'id' | 'created_at'>
        Update: Partial<Omit<Profile, 'id' | 'created_at'>>
      }
      properties: {
        Row: Property
        Insert: Omit<Property, 'id' | 'created_at'>
        Update: Partial<Omit<Property, 'id' | 'created_at'>>
      }
      property_media: {
        Row: PropertyMedia
        Insert: Omit<PropertyMedia, 'id' | 'created_at'>
        Update: Partial<Omit<PropertyMedia, 'id' | 'created_at'>>
      }
      blog_posts: {
        Row: BlogPost
        Insert: Omit<BlogPost, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<BlogPost, 'id' | 'created_at'>>
      }
    }
  }
}
