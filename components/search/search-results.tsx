"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Star, MapPin, Wifi, Car, Utensils, Heart } from "lucide-react"
import Link from "next/link"
import { useState, useEffect } from "react"
import { searchProperties } from "@/lib/actions/properties"
import { toast } from "@/hooks/use-toast"
import { getPropertyImage } from "@/lib/utils/pexels-api"

interface SearchResultsProps {
  filters: any
}

export function SearchResults({ filters }: SearchResultsProps) {
  const [properties, setProperties] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [propertyImages, setPropertyImages] = useState<Record<string, string>>({})

  useEffect(() => {
    async function fetchProperties() {
      setLoading(true)
      try {
        const results = await searchProperties(filters)
        setProperties(results)

        const imagePromises = results.map(async (property: any) => {
          if (!property.image_url) {
            const pexelsImage = await getPropertyImage(property.property_type, property.city)
            return { id: property.id, image: pexelsImage }
          }
          return { id: property.id, image: property.image_url }
        })

        const images = await Promise.all(imagePromises)
        const imageMap = images.reduce(
          (acc, { id, image }) => {
            acc[id] = image
            return acc
          },
          {} as Record<string, string>,
        )

        setPropertyImages(imageMap)
      } catch (error) {
        console.error("Error fetching properties:", error)
        toast({
          title: "Error",
          description: "Failed to load properties",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchProperties()
  }, [filters])

  async function handleWishlistToggle(propertyId: string) {
    toast({
      title: "Feature Coming Soon",
      description: "Please log in to save properties to your wishlist",
    })
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="overflow-hidden animate-pulse">
            <div className="md:flex">
              <div className="md:w-1/3 bg-gray-200 h-48"></div>
              <div className="md:w-2/3 p-6">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-6 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">{properties.length} properties found</h2>
        <div className="text-sm text-gray-600">Showing results for your search</div>
      </div>

      <div className="space-y-4">
        {properties.map((property) => (
          <Card key={property.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <div className="md:flex">
              <div className="md:w-1/3">
                <img
                  src={propertyImages[property.id] || "/placeholder.svg?height=200&width=300&query=modern property"}
                  alt={property.title}
                  className="w-full h-48 md:h-full object-cover"
                />
              </div>
              <CardContent className="md:w-2/3 p-6">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <Badge variant="secondary" className="mb-2 capitalize">
                      {property.type}
                    </Badge>
                    <h3 className="text-xl font-semibold text-gray-900 mb-1">{property.title}</h3>
                    <div className="flex items-center text-gray-600 mb-2">
                      <MapPin className="h-4 w-4 mr-1" />
                      {property.location}
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => handleWishlistToggle(property.id)}>
                    <Heart className="h-4 w-4" />
                  </Button>
                </div>

                <p className="text-gray-600 mb-4">{property.description}</p>

                <div className="flex items-center gap-4 mb-4">
                  {property.amenities?.slice(0, 3).map((amenity: string) => (
                    <div key={amenity} className="flex items-center text-sm text-gray-500">
                      {amenity === "WiFi" && <Wifi className="h-4 w-4 mr-1" />}
                      {amenity === "Kitchen" && <Utensils className="h-4 w-4 mr-1" />}
                      {amenity === "Parking" && <Car className="h-4 w-4 mr-1" />}
                      {amenity}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                    <span className="font-medium">{property.average_rating || "New"}</span>
                    {property.review_count > 0 && (
                      <span className="text-gray-500 ml-1">({property.review_count} reviews)</span>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">
                      ${property.price_per_night}
                      <span className="text-sm font-normal text-gray-500"> / night</span>
                    </div>
                    <Link href={`/property/${property.id}`}>
                      <Button className="mt-2">View Details</Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
