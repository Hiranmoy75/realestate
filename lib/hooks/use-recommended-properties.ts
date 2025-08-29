"use client"

import { useQuery } from "@tanstack/react-query"
import { createClient } from "@/lib/supabase/client"

const supabase = createClient()

export interface RecommendedProperty {
  id: string
  property_id: string
  recommendation_score: number
  reason: string
  created_at: string
  property: {
    id: string
    title: string
    description: string
    price_per_night: number
    bedrooms: number
    bathrooms: number
    max_guests: number
    property_type: string
    address: string
    city: string
    state: string
    country: string
    amenities: string[]
    average_rating?: number
    review_count?: number
    image_url?: string
  }
}
async function getRecommendedPropertiesByUser(): Promise<any[]> {

   const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error("No user found or error fetching user:", userError);
    return []; // or throw new Error("User not logged in")
  }

  const { data, error } = await supabase
    .from("recommended_properties")
    .select(`
      id,
      property_id,
      recommendation_score,
      reason,
      created_at,
      property:properties (
        id,
        title,
        description,
        price_per_night,
        bedrooms,
        bathrooms,
        max_guests,
        property_type,
        address,
        city,
        state,
        country,
        amenities
      )
    `)
    .eq("user_id", user.id) // 👈 filter by user_id
    .order("recommendation_score", { ascending: false })
    .limit(12);

  if (error) {
    console.error("Error fetching recommended properties for user:", error);
    throw error;
  }

  const propertiesWithImagesAndRatings = await Promise.all(
    (data || []).map(async (item) => {
      const { data: imageData } = await supabase
        .from("property_images")
        .select("image_url")
        .eq("property_id", item.property_id)
        .eq("is_primary", true)
        .single();

      const { data: reviewsData } = await supabase
        .from("reviews")
        .select("rating")
        .eq("property_id", item.property_id);

      const averageRating =
        reviewsData && reviewsData.length > 0
          ? reviewsData.reduce((sum, review) => sum + review.rating, 0) / reviewsData.length
          : null;

      return {
        ...item,
        property: {
          ...item.property,
          image_url: imageData?.image_url,
          average_rating: averageRating ? Number(averageRating.toFixed(1)) : undefined,
          review_count: reviewsData?.length || 0,
        },
      };
    })
  );

  return propertiesWithImagesAndRatings;
}


export function useRecommendedProperties() {
  return useQuery({
    queryKey: ["recommended-properties"], // cache per user
    queryFn: () => getRecommendedPropertiesByUser(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

