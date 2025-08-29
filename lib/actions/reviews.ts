"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export interface ReviewFormData {
  property_id: string
  booking_id: string
  rating: number
  cleanliness_rating: number
  accuracy_rating: number
  checkin_rating: number
  communication_rating: number
  location_rating: number
  value_rating: number
  comment: string
}

export async function createReview(formData: ReviewFormData) {
  const supabase = await createClient()

  // Get the current user
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    throw new Error("Authentication required")
  }

  // Insert the review into the database
  const { data: review, error } = await supabase
    .from("reviews")
    .insert({
      property_id: formData.property_id,
      booking_id: formData.booking_id,
      reviewer_id: user.id,
      rating: formData.rating,
      cleanliness_rating: formData.cleanliness_rating,
      accuracy_rating: formData.accuracy_rating,
      check_in_rating: formData.checkin_rating,
      communication_rating: formData.communication_rating,
      location_rating: formData.location_rating,
      value_rating: formData.value_rating,
      comment: formData.comment,
    })
    .select()
    .single()

  if (error) {
    console.error("Error creating review:", error)
    throw new Error("Failed to create review")
  }

  // Update the booking to mark it as reviewed
  await supabase.from("bookings").update({ reviewed: true }).eq("id", formData.booking_id)

  // Revalidate relevant pages
  revalidatePath(`/property/${formData.property_id}`)
  revalidatePath("/trips")

  return review
}

export async function getPropertyReviews(propertyId: string) {
  const supabase = await createClient()

  const { data: reviews, error } = await supabase
    .from("reviews")
    .select(`
      *,
      users:guest_id (
        first_name,
        last_name,
        avatar_url
      )
    `)
    .eq("property_id", propertyId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching property reviews:", error)
    return []
  }

  return (
    reviews?.map((review) => ({
      ...review,
      users: review.users
        ? {
            ...review.users,
            full_name: `${review.users.first_name} ${review.users.last_name}`.trim(),
          }
        : null,
    })) || []
  )
}
