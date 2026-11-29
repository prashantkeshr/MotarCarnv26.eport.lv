export interface Brand {
  id: string
  name: string
  slug: string
  country: string
  countryCode: string
  founded: number
  description: string
  category: string[]
  markets: string[]
  logo: string | null
  website: string
  models: string[]
}

export interface EngineSpec {
  type: string
  displacement: number | null
  power: number
  torque: number
  cylinders: number | null
}

export interface BatterySpec {
  capacity: number
  chemistry: string
  range: number
  rangeProtocol: string
  chargingPower: number
  fastChargePower: number
  connector: string
  chargeTime0to100AC: string
  chargeTime10to80DC: string
}

export interface DimensionSpec {
  length: number
  width: number
  height: number
  wheelbase: number
  groundClearance: number
  bootCapacity: number
  weight: number
}

export interface SafetySpec {
  airbags: number
  abs: boolean
  esc: boolean
  rearCamera: boolean
  ncapRating: number | null
  ncapOrg?: string
  ncapYear?: number
}

export interface Variant {
  id: string
  name: string
  price: number
  fuel: string
  transmission: string
  engine: EngineSpec
  battery?: BatterySpec
  performance: { acceleration0to100: number | null; topSpeed: number }
  efficiency?: { mileage: number; unit: string; protocol: string }
  dimensions: DimensionSpec
  safety: SafetySpec
  features: string[]
}

export interface Vehicle {
  id: string
  slug: string
  brand: string
  model: string
  generation: string
  modelYear: number
  type: string
  market: string
  priceRange: { min: number; max: number; currency: string; type: string; asOf: string }
  tagline: string
  image: string | null
  isEV?: boolean
  colors: string[]
  variants: Variant[]
  source: string
  lastVerified: string
}

export interface GuideSection {
  heading: string
  body: string
  points?: string[]
}

export interface Guide {
  id: string
  slug: string
  title: string
  description: string
  category: string
  market: string | null
  readTime: number
  date: string
  featured: boolean
  content: string
  sections?: GuideSection[]
}

export type BodyType = 'Hatchback' | 'Sedan' | 'SUV' | 'Coupe' | 'Convertible' | 'Sports' | 'Luxury' | 'Pickup' | 'Van' | 'Electric'

export interface CompareVehicle {
  vehicleId: string
  variantId: string
}
