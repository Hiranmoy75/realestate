"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function toggleWishlist(propertyId: string) {
  const supabase = await createClient()

  // Get the current user
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    throw new Error("Authentication required")
  }

  // Check if property is already in wishlist
  const { data: existing, error: checkError } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", user.id)
    .eq("property_id", propertyId)
    .single()

  if (checkError && checkError.code !== "PGRST116") {
    console.error("Error checking wishlist:", checkError)
    throw new Error("Failed to check wishlist")
  }

  if (existing) {
    // Remove from wishlist
    const { error: deleteError } = await supabase
      .from("wishlists")
      .delete()
      .eq("user_id", user.id)
      .eq("property_id", propertyId)

    if (deleteError) {
      console.error("Error removing from wishlist:", deleteError)
      throw new Error("Failed to remove from wishlist")
    }
  } else {
    // Add to wishlist
    const { error: insertError } = await supabase.from("wishlists").insert({
      user_id: user.id,
      property_id: propertyId,
    })

    if (insertError) {
      console.error("Error adding to wishlist:", insertError)
      throw new Error("Failed to add to wishlist")
    }
  }

  // Revalidate relevant pages
  revalidatePath("/wishlist")
  revalidatePath(`/property/${propertyId}`)

  return !existing // Return true if added, false if removed
}

export async function getUserWishlist(userId: string) {
  const supabase = await createClient()

  const { data: wishlist, error } = await supabase
    .from("wishlists")
    .select(`
      *,
      properties (
        id,
        title,
        description,
        address,
        city,
        state,
        country,
        postal_code,
        bedrooms,
        bathrooms,  
        amenities,
        price_per_night,
        property_type,
        property_images (
          image_url,
          is_primary
        )
      )
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching user wishlist:", error)
    return []
  }

  const transformedWishlist = await Promise.all(
    (wishlist || []).map(async (item) => {
      const property = item.properties

      // Get primary image or first image
      const primaryImage = property.property_images?.find((img: any) => img.is_primary) || property.property_images?.[0]

      // Calculate average rating from reviews
      const { data: reviews } = await supabase.from("reviews").select("rating").eq("property_id", property.id)

      const averageRating =
        reviews && reviews.length > 0
          ? reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / reviews.length
          : 0

      return {
        ...item,
        properties: {
          ...property,
          image_url: primaryImage?.image_url || "/placeholder.svg?height=200&width=300",
          average_rating: Number(averageRating.toFixed(1)),
          review_count: reviews?.length || 0,
        },
      }
    }),
  )

  return transformedWishlist
}

export async function isPropertyInWishlist(propertyId: string, userId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("wishlists")
    .select("id")
    .eq("user_id", userId)
    .eq("property_id", propertyId)
    .single()

  if (error && error.code !== "PGRST116") {
    console.error("Error checking wishlist:", error)
    return false
  }

  return !!data
}
