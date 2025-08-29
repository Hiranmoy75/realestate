import { notFound } from "next/navigation"
import { MainLayout } from "@/components/layout/main-layout"
import { PropertyGallery } from "@/components/property/property-gallery"
import { PropertyDetails } from "@/components/property/property-details"
import { PropertyBooking } from "@/components/property/property-booking"
import { PropertyReviews } from "@/components/property/property-reviews"
import { PropertyHost } from "@/components/property/property-host"
import { PropertyAmenities } from "@/components/property/property-amenities"
import { PropertyTracker } from "@/components/property/property-tracker"
import { createClient } from "@/lib/supabase/server"

interface PropertyPageProps {
  params: { id: string }
}

export default async function PropertyPage({ params }: PropertyPageProps) {
  const supabase = await createClient()

  // Fetch property with host information
  const { data: property, error } = await supabase
    .from("properties")
    .select(`
      *,
      users!properties_host_id_fkey (
        id,
        first_name,
        last_name,
        avatar_url,
        created_at
      ),
      property_images (
        image_url,
        alt_text,
        is_primary,
        display_order
      )
    `)
    .eq("id", params.id)
    .eq("is_active", true)
    .single()

  if (error || !property) {
    notFound()
  }

  // Calculate average rating
  const { data: reviews } = await supabase.from("reviews").select("rating").eq("property_id", params.id)

  const averageRating =
    reviews && reviews.length > 0 ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0

  const hostData = property.users || {}

  // Format property data
  const formattedProperty = {
    ...property,
    location: `${property.city}, ${property.state}`,
    price: property.price_per_night,
    rating: averageRating,
    reviews: reviews?.length || 0,
    images:
      property.property_images?.sort((a, b) => a.display_order - b.display_order)?.map((img) => img.image_url) || [],
    amenities: property.amenities || [],
    type: property.property_type,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    guests: property.max_guests,
    host: {
      id: hostData.id || property.host_id || "unknown",
      name: `${hostData.first_name || ""} ${hostData.last_name || ""}`.trim() || "Host",
      avatar: hostData.avatar_url || null,
      joinedDate: hostData.created_at
        ? new Date(hostData.created_at).getFullYear().toString()
        : new Date().getFullYear().toString(),
      verified: true,
      responseRate: 98,
      responseTime: "within an hour",
    },
    rules: property.house_rules || [],
  }

  return (
    <MainLayout>
      <PropertyTracker
        property={{
          id: property.id,
          title: property.title,
          price: property.price_per_night,
          address: property.address,
          city: property.city,
          state: property.state,
          image_url: formattedProperty.images[0],
          property_type: property.property_type,
        }}
      />

      <div className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          <PropertyGallery
            images={formattedProperty.images}
            title={formattedProperty.title}
            propertyType={formattedProperty.type}
            location={formattedProperty.location}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <PropertyDetails property={formattedProperty} />
              <PropertyAmenities amenities={formattedProperty.amenities} />
              <PropertyHost host={formattedProperty.host} propertyId={params.id} />
              <PropertyReviews
                propertyId={params.id}
                rating={formattedProperty.rating}
                reviewCount={formattedProperty.reviews}
              />
            </div>

            <div className="lg:col-span-1">
              <PropertyBooking property={formattedProperty} />
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
