/**
 * Constants for StrongTower Holdings
 * Includes state/LGA mapping, house types, bedroom categories, and land size units
 */

import type { HouseType, BedroomCategory, LandSizeUnit, ListingCategory } from './types'

// ==================== Company Contact ====================

/** StrongTower Holdings WhatsApp number, international format, digits only. */
export const COMPANY_WHATSAPP = '2347035209012'

// ==================== Nigerian States & Local Governments ====================

export { STATE_LGA_MAPPING } from './nigeria-lgas'

// ==================== House Type Categories ====================

export const HOUSE_TYPES: Array<{ value: HouseType; label: string }> = [
  { value: 'duplex', label: 'Duplex' },
  { value: 'bungalow', label: 'Bungalow' },
  { value: 'flat', label: 'Flat/Apartment' },
  { value: 'terrace', label: 'Terrace' },
  { value: 'detached', label: 'Detached' },
  { value: 'semi_detached', label: 'Semi-Detached' },
  { value: 'townhouse', label: 'Townhouse' },
  { value: 'cottage', label: 'Cottage' }
]

// ==================== Bedroom Categories ====================

export const BEDROOM_CATEGORIES: Array<{ value: BedroomCategory; label: string }> = [
  { value: '1', label: '1 Bedroom' },
  { value: '2', label: '2 Bedrooms' },
  { value: '3', label: '3 Bedrooms' },
  { value: '4', label: '4 Bedrooms' },
  { value: '5_plus', label: '5+ Bedrooms' }
]

// ==================== Land Size Units ====================

export const LAND_SIZE_UNITS: Array<{ value: LandSizeUnit; label: string; abbreviation: string }> = [
  { value: 'sqm', label: 'Square Metres', abbreviation: 'sqm' },
  { value: 'sqft', label: 'Square Feet', abbreviation: 'sqft' },
  { value: 'acres', label: 'Acres', abbreviation: 'ac' },
  { value: 'hectares', label: 'Hectares', abbreviation: 'ha' },
  { value: 'plots', label: 'Plots', abbreviation: 'plots' }
]

// ==================== Nigerian States (hardcoded for reliability) ====================

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT', 'Gombe', 'Imo',
  'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa',
  'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba',
  'Yobe', 'Zamfara'
] as const

// ==================== Listing Categories ====================

export const LISTING_CATEGORIES: Array<{ value: ListingCategory; label: string; propertyType: 'house' | 'land' }> = [
  { value: 'new-builds', label: 'New Builds', propertyType: 'house' },
  { value: 'houses-rent', label: 'Houses & Apartments For Rent', propertyType: 'house' },
  { value: 'houses-sale', label: 'Houses & Apartments For Sale', propertyType: 'house' },
  { value: 'short-let', label: 'Short Let', propertyType: 'house' },
  { value: 'land-rent', label: 'Land & Plots for Rent', propertyType: 'land' },
  { value: 'land-sale', label: 'Land & Plots For Sale', propertyType: 'land' },
  { value: 'event-centres', label: 'Event Centres, Venues & Workstations', propertyType: 'house' },
  { value: 'commercial-rent', label: 'Commercial Property For Rent', propertyType: 'house' },
  { value: 'commercial-sale', label: 'Commercial Property For Sale', propertyType: 'house' },
]
