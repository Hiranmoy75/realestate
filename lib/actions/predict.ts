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

export async function recCreateProperties(formDataArray: PropertyFormData[]) {
  const supabase = await createClient()

  // Get the current user
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    throw new Error("Authentication required")
  }

  if (!formDataArray || formDataArray.length === 0) {
    throw new Error("No properties provided")
  }

  // Get all titles we are trying to insert
  const newTitles = formDataArray.map((p) => p.title)

  // 🔍 Check for existing properties with the same titles (per host)
  const { data: existingProperties, error: existingError } = await supabase
    .from("properties")
    .select("title")
    .eq("host_id", user.id)
    .in("title", newTitles)

  if (existingError) {
    console.error("Error checking existing properties:", existingError)
    throw new Error("Failed to validate properties")
  }

  const existingTitles = new Set(existingProperties?.map((p) => p.title) || [])

  // Filter out duplicates
  const uniqueProperties = formDataArray.filter((p) => !existingTitles.has(p.title))

  if (uniqueProperties.length === 0) {
    throw new Error("All properties already exist")
  }

  // Insert unique properties
  const { data: insertedProperties, error } = await supabase
    .from("properties")
    .insert(
      uniqueProperties.map((formData) => ({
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
      })),
    )
    .select()

  if (error) {
    console.error("Error inserting properties:", error)
    throw new Error("Failed to create properties")
  }

  // Revalidate
  revalidatePath("/")
  revalidatePath("/host")

  return insertedProperties
}
