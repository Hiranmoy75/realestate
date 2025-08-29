"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Star, MapPin, Heart, Trash2 } from "lucide-react"
import Link from "next/link"
import { getUserWishlist, toggleWishlist } from "@/lib/actions/wishlist"
import { toast } from "@/hooks/use-toast"
import { getPropertyImage } from "@/lib/utils/pexels-api"
import { ConfirmationModal } from "@/components/ui/confirmation-modal"
import { getRecommendations } from "@/lib/service/recommendations"
import { useRecCreateProperty } from "@/lib/hooks/use-predict"

interface WishlistGridProps {
  user: any
}

export function WishlistGrid({ user }: WishlistGridProps) {
  const [wishlistItems, setWishlistItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [propertyImages, setPropertyImages] = useState<Record<string, string>>({})
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean
    propertyId: string
    propertyTitle: string
  }>({
    isOpen: false,
    propertyId: "",
    propertyTitle: "",
  })
  const [removing, setRemoving] = useState(false)
  const ReccreateProperty = useRecCreateProperty()

function convertToWishlist(data:any) {
  return {
    wishlist: data.map((item:any) => {
      const property = item.properties;
      return {
        title: property.title,
        description: `${property.title}. This property is in ${property.city}, ${property.state}...`,
        property_type: property.property_type,
        address: property.address,
        Location: property.city,
        city: property.city,
        state: property.state,
        country: property.country,
        postal_code: property.postal_code || "000000", // default if not available
        price_per_night: property.price_per_night,
        bedrooms: property.bedrooms || null,
        bathrooms: property.bathrooms || null,
        max_guests: property.max_guests || null,
        amenities: property.amenities || [],
        total_area: property.total_area || 7000,
      };
    }),
  };
}


  useEffect(() => {
    async function fetchWishlist() {
      try {
        const items = await getUserWishlist(user.id)
        const payload = convertToWishlist(items);
        console.log(payload)
        setWishlistItems(items)

        //called recomendation api 

     
      const data = await getRecommendations(
        payload,
        setLoading,
        ReccreateProperty
      );
     
        const imagePromises = items.map(async (item: any) => {
          const property = item.properties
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
        console.error("Error fetching wishlist:", error)
        toast({
          title: "Error",
          description: "Failed to load wishlist items",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    if (user?.id) {
      fetchWishlist()
    }
  }, [user?.id])

  const handleRemoveClick = (propertyId: string, propertyTitle: string) => {
    setConfirmModal({
      isOpen: true,
      propertyId,
      propertyTitle,
    })
  }

  const confirmRemoveFromWishlist = async () => {
    setRemoving(true)
    try {
      await toggleWishlist(confirmModal.propertyId)
      setWishlistItems((prev) => prev.filter((item) => item.property_id !== confirmModal.propertyId))
      toast({
        title: "Removed from wishlist",
        description: `${confirmModal.propertyTitle} has been removed from your wishlist`,
      })
    } catch (error) {
      console.error("Error removing from wishlist:", error)
      toast({
        title: "Error",
        description: "Failed to remove from wishlist. Please try again.",
        variant: "destructive",
      })
    } finally {
      setRemoving(false)
      setConfirmModal({ isOpen: false, propertyId: "", propertyTitle: "" })
    }
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="text-gray-600 mt-4">Loading your wishlist...</p>
      </div>
    )
  }

  if (wishlistItems.length === 0) {
    return (
      <div className="text-center py-12">
        <Heart className="h-16 w-16 mx-auto mb-4 text-gray-300" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Your wishlist is empty</h3>
        <p className="text-gray-600 mb-6">Start exploring and save properties you love</p>
        <Link href="/search">
          <Button>Explore Properties</Button>
        </Link>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <p className="text-gray-600">{wishlistItems.length} saved properties</p>
          <Button variant="outline" size="sm">
            Share Wishlist
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistItems.map((item) => {
            const property = item.properties
            const formattedItem = {
              id: property.id,
              title: property.title,
              location:
                `${property.city || ""}, ${property.state || ""}`.replace(/^,\s*|,\s*$/g, "") ||
                property.location ||
                "Location not specified",
              price: property.price_per_night,
              rating: property.average_rating || 0,
              reviews: property.review_count || 0,
              image: propertyImages[property.id] || property.image_url,
              type: property.property_type || property.type,
              savedDate: item.created_at,
            }

            return (
              <Card key={item.id} className="group hover:shadow-lg transition-shadow duration-300">
                <div className="relative overflow-hidden rounded-t-lg">
                  <Link href={`/property/${formattedItem.id}`}>
                    <img
                      src={formattedItem.image || "/placeholder.svg?height=200&width=300&query=modern property"}
                      alt={formattedItem.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                  <Badge className="absolute top-3 left-3 bg-white text-gray-900 capitalize">
                    {formattedItem.type}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-3 right-3 bg-white/80 hover:bg-white"
                    onClick={() => handleRemoveClick(property.id, formattedItem.title)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="h-4 w-4 mr-1" />
                      {formattedItem.location}
                    </div>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                      <span className="text-sm font-medium">
                        {formattedItem.rating > 0 ? formattedItem.rating.toFixed(1) : "New"}
                      </span>
                      {formattedItem.reviews > 0 && (
                        <span className="text-sm text-gray-500 ml-1">({formattedItem.reviews})</span>
                      )}
                    </div>
                  </div>

                  <Link href={`/property/${formattedItem.id}`}>
                    <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                      {formattedItem.title}
                    </h3>
                  </Link>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-lg font-bold text-gray-900">${formattedItem.price}</span>
                      <span className="text-sm text-gray-500"> / night</span>
                    </div>
                    <p className="text-xs text-gray-500">
                      Saved {new Date(formattedItem.savedDate).toLocaleDateString()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, propertyId: "", propertyTitle: "" })}
        onConfirm={confirmRemoveFromWishlist}
        title="Remove from Wishlist"
        description={`Are you sure you want to remove "${confirmModal.propertyTitle}" from your wishlist?`}
        confirmText="Remove"
        cancelText="Cancel"
        variant="destructive"
        loading={removing}
      />
    </>
  )
}
