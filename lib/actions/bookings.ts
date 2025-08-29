"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export interface BookingFormData {
  property_id: string
  check_in_date: string
  check_out_date: string
  guests_count: number
  total_price: number
  message?: string
}

export async function createBooking(formData: BookingFormData) {
  const supabase = await createClient()

  // Get the current user
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    throw new Error("Authentication required")
  }

  const { data: property, error: propertyError } = await supabase
    .from("properties")
    .select(`
      id,
      title,
      host_id,
      users!properties_host_id_fkey (
        first_name,
        last_name,
        email
      )
    `)
    .eq("id", formData.property_id)
    .single()

  if (propertyError || !property) {
    throw new Error("Property not found")
  }

  // Insert the booking into the database
  const { data: booking, error } = await supabase
    .from("bookings")
    .insert({
      property_id: formData.property_id,
      guest_id: user.id,
      check_in_date: formData.check_in_date,
      check_out_date: formData.check_out_date,
      guests_count: formData.guests_count,
      total_price: formData.total_price,
      status: "confirmed",
    })
    .select()
    .single()

  if (error) {
    console.error("Error creating booking:", error)
    throw new Error("Failed to create booking")
  }

  if (property.host_id !== user.id) {
    await supabase.from("notifications").insert({
      user_id: property.host_id,
      type: "new_booking",
      title: "New Booking Received",
      message: `You have a new booking for ${property.title} from ${new Date(formData.check_in_date).toLocaleDateString()} to ${new Date(formData.check_out_date).toLocaleDateString()}`,
      data: {
        booking_id: booking.id,
        property_id: formData.property_id,
        guest_id: user.id,
      },
    })
  }

  if (formData.message && formData.message.trim()) {
    await supabase.from("messages").insert({
      sender_id: user.id,
      recipient_id: property.host_id,
      property_id: formData.property_id,
      booking_id: booking.id,
      content: formData.message,
      message_type: "booking_inquiry",
    })
  }

  // Revalidate relevant pages
  revalidatePath("/trips")
  revalidatePath("/host")
  revalidatePath("/inbox")

  return booking
}

export async function getUserBookings(userId: string) {
  const supabase = await createClient()

  const { data: bookings, error } = await supabase
    .from("bookings")
    .select(`
      *,
      properties (
        title,
        address,
        city,
        state,
        property_type
      )
    `)
    .eq("guest_id", userId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching user bookings:", error)
    return []
  }

  return bookings || []
}

export async function getHostBookings(hostId: string) {
  const supabase = await createClient()

  const { data: bookings, error } = await supabase
    .from("bookings")
    .select(`
      *,
      properties!inner (
        title,
        address,
        city,
        state,
        property_type
      ),
      users:guest_id (
        first_name,
        last_name,
        avatar_url
      )
    `)
    .eq("properties.host_id", hostId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching host bookings:", error)
    return []
  }

  return bookings || []
}
