"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export interface PropertyFormData {
  title: string
  description: string
  property_type: string
  address: string
  city: string
  state: string
  country: string
  postal_code: string
  price: number
  bedrooms: number
  bathrooms: number
  guests: number
  amenities: string[]
}

export async function createProperty(formData: PropertyFormData) {
  const supabase = await createClient()

  // Get the current user
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    throw new Error("Authentication required")
  }

  // Insert the property into the database
  const { data: property, error } = await supabase
    .from("properties")
    .insert({
      title: formData.title,
      description: formData.description,
      property_type: formData.property_type,
      address: formData.address,
      city: formData.city,
      state: formData.state,
      country: formData.country,
      postal_code: formData.postal_code,
      price_per_night: formData.price,
      bedrooms: formData.bedrooms,
      bathrooms: formData.bathrooms,
      max_guests: formData.guests,
      amenities: formData.amenities,
      host_id: user.id,
      is_active: true,
    })
    .select()
    .single()

  if (error) {
    console.error("Error creating property:", error)
    throw new Error("Failed to create property")
  }

  // Revalidate the home page and host dashboard to show the new property
  revalidatePath("/")
  revalidatePath("/host")

  return property
}

export async function getProperties() {
  const supabase = await createClient()

  const { data: properties, error } = await supabase
    .from("properties")
    .select(`
      *,
      users:host_id (
        first_name,
        last_name,
        avatar_url
      )
    `)
    .eq("is_active", true)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching properties:", error)
    return []
  }

  return properties || []
}

export async function getHostProperties(hostId: string) {
  const supabase = await createClient()

  // Get properties with booking statistics and ratings
  const { data: properties, error } = await supabase
    .from("properties")
    .select(`
      *,
      bookings!inner(
        id,
        total_price,
        status,
        check_in_date,
        check_out_date
      ),
      reviews!inner(
        id,
        rating
      )
    `)
    .eq("host_id", hostId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching host properties:", error)
    return []
  }

  // Calculate statistics for each property
  const propertiesWithStats = (properties || []).map((property) => {
    const bookings = property.bookings || []
    const reviews = property.reviews || []

    // Calculate booking count (confirmed bookings only)
    const booking_count = bookings.filter((b) => b.status === "confirmed").length

    // Calculate total revenue from confirmed bookings
    const total_revenue = bookings
      .filter((b) => b.status === "confirmed")
      .reduce((sum, booking) => sum + (booking.total_price || 0), 0)

    // Calculate average rating
    const average_rating =
      reviews.length > 0 ? reviews.reduce((sum, review) => sum + (review.rating || 0), 0) / reviews.length : 0

    return {
      ...property,
      booking_count,
      total_revenue,
      average_rating: Math.round(average_rating * 10) / 10, // Round to 1 decimal
      view_count: 0, // Placeholder for now
      location: `${property.city}, ${property.state}`,
      status: property.is_active ? "active" : "inactive",
    }
  })

  return propertiesWithStats
}

export async function getHostPropertiesWithStats(hostId: string) {
  const supabase = await createClient()

  // First get all properties
  const { data: properties, error: propertiesError } = await supabase
    .from("properties")
    .select("*")
    .eq("host_id", hostId)
    .order("created_at", { ascending: false })

  if (propertiesError) {
    console.error("Error fetching host properties:", propertiesError)
    return {
      properties: [],
      totalBookings: 0,
      totalRevenue: 0,
      averageRating: 0,
    }
  }

  if (!properties || properties.length === 0) {
    return {
      properties: [],
      totalBookings: 0,
      totalRevenue: 0,
      averageRating: 0,
    }
  }

  // Get booking statistics for all properties
  const propertyIds = properties.map((p) => p.id)

  const { data: bookings } = await supabase
    .from("bookings")
    .select("property_id, total_price, status")
    .in("property_id", propertyIds)

  const { data: reviews } = await supabase.from("reviews").select("property_id, rating").in("property_id", propertyIds)

  // Calculate statistics for each property
  const propertiesWithStats = properties.map((property) => {
    const propertyBookings = (bookings || []).filter((b) => b.property_id === property.id)
    const propertyReviews = (reviews || []).filter((r) => r.property_id === property.id)

    // Calculate booking count (confirmed bookings only)
    const booking_count = propertyBookings.filter((b) => b.status === "confirmed").length

    // Calculate total revenue from confirmed bookings
    const total_revenue = propertyBookings
      .filter((b) => b.status === "confirmed")
      .reduce((sum, booking) => sum + (booking.total_price || 0), 0)

    // Calculate average rating
    const average_rating =
      propertyReviews.length > 0
        ? propertyReviews.reduce((sum, review) => sum + (review.rating || 0), 0) / propertyReviews.length
        : 0

    return {
      ...property,
      booking_count,
      total_revenue,
      average_rating: Math.round(average_rating * 10) / 10, // Round to 1 decimal
      view_count: 0, // Placeholder for now
      location: `${property.city}, ${property.state}`,
      status: property.is_active ? "active" : "inactive",
    }
  })

  const totalBookings = propertiesWithStats.reduce((sum, property) => sum + property.booking_count, 0)
  const totalRevenue = propertiesWithStats.reduce((sum, property) => sum + property.total_revenue, 0)
  const averageRating =
    propertiesWithStats.length > 0
      ? propertiesWithStats.reduce((sum, property) => sum + property.average_rating, 0) / propertiesWithStats.length
      : 0

  return {
    properties: propertiesWithStats,
    totalBookings,
    totalRevenue,
    averageRating: Math.round(averageRating * 10) / 10,
  }
}

export async function searchProperties(filters: {
  location?: string
  checkin?: string
  checkout?: string
  guests?: string
  minPrice?: string
  maxPrice?: string
  propertyType?: string
  amenities?: string[]
}) {
  const supabase = await createClient()

  let query = supabase
    .from("properties")
    .select(`
      *,
      property_images!left(image_url, is_primary),
      reviews!left(rating)
    `)
    .eq("is_active", true)

  // Filter by location (search in city, state, address)
  if (filters.location) {
    query = query.or(
      `city.ilike.%${filters.location}%,state.ilike.%${filters.location}%,address.ilike.%${filters.location}%`,
    )
  }

  // Filter by property type
  if (filters.propertyType && filters.propertyType !== "all") {
    query = query.eq("property_type", filters.propertyType)
  }

  // Filter by guest capacity
  if (filters.guests) {
    query = query.gte("max_guests", Number.parseInt(filters.guests))
  }

  // Filter by price range
  if (filters.minPrice) {
    query = query.gte("price_per_night", Number.parseInt(filters.minPrice))
  }
  if (filters.maxPrice) {
    query = query.lte("price_per_night", Number.parseInt(filters.maxPrice))
  }

  const { data: properties, error } = await query.order("created_at", { ascending: false })

  if (error) {
    console.error("Error searching properties:", error)
    return []
  }

  // Process the results to include primary image and average rating
  const processedProperties = (properties || []).map((property) => {
    const primaryImage = property.property_images?.find((img: any) => img.is_primary) || property.property_images?.[0]
    const reviews = property.reviews || []
    const averageRating =
      reviews.length > 0
        ? reviews.reduce((sum: number, review: any) => sum + (review.rating || 0), 0) / reviews.length
        : 0

    return {
      ...property,
      image_url: primaryImage?.image_url || null,
      average_rating: Math.round(averageRating * 10) / 10,
      review_count: reviews.length,
      location: `${property.city}, ${property.state}`,
      type: property.property_type,
    }
  })

  return processedProperties
}
