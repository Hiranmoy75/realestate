"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star, MapPin, Wifi, Car, Utensils, TrendingUp } from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"
import { WishlistButton } from "@/components/ui/wishlist-button"
import { useRecommendedProperties } from "@/lib/hooks/use-recommended-properties"
import { useState, useEffect } from "react"
import { getPropertyImage } from "@/lib/utils/pexels-api"

export function RecommendedProperties() {
  const { data: recommendedProperties = [], isLoading } = useRecommendedProperties()
  const [propertyImages, setPropertyImages] = useState<Record<string, string>>({})

  useEffect(() => {
    async function fetchImages() {
      if (recommendedProperties.length > 0) {
        const imagePromises = recommendedProperties.map(async (item: any) => {
          const property = item.property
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
      }
    }

    fetchImages()
  }, [recommendedProperties])

  if (isLoading) {
    return (
      <section className="py-16 bg-gradient-to-br from-amber-50 to-orange-50">
        <div className="container mx-auto px-4">
          <div className="flex gap-6 overflow-x-auto pb-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse flex-shrink-0 w-80">
                <div className="bg-gray-300 h-48 rounded-t-lg"></div>
                <div className="bg-white p-4 rounded-b-lg">
                  <div className="h-4 bg-gray-300 rounded mb-2"></div>
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-16 bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-amber-100/30 via-orange-100/30 to-red-100/30"></div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center mb-4">
            <TrendingUp className="h-8 w-8 text-amber-600 mr-3" />
            <h2 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-gray-900 via-amber-800 to-orange-800 bg-clip-text text-transparent">
              Recommended Properties
            </h2>
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Personalized recommendations based on your preferences and trending locations
          </p>
        </motion.div>

        <div
          className="flex gap-6 overflow-x-auto pb-6 scrollbar-hide"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {recommendedProperties.map((item, index) => {
            const property = item.property
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.1,
                  ease: "easeOut",
                }}
                viewport={{ once: true }}
                whileHover={{ y: -8 }}
                className="flex-shrink-0 w-80"
              >
                <Card className="group hover:shadow-2xl transition-all duration-500 relative overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-lg h-full">
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-orange-500/5 to-red-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                  <div className="absolute top-3 right-3 z-10">
                    <WishlistButton propertyId={property.id} />
                  </div>

                  <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
                    <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-xs">
                      Recommended
                    </Badge>
                    <Badge variant="secondary" className="bg-white/90 text-amber-700 border-0 text-xs">
                      {item.reason}
                    </Badge>
                  </div>

                  <Link href={`/property/${property.id}`}>
                    <div className="relative overflow-hidden rounded-t-lg">
                      <motion.img
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        src={
                          propertyImages[property.id] || "/placeholder.svg?height=200&width=300&query=luxury property"
                        }
                        alt={property.title}
                        className="w-full h-48 object-cover"
                      />
                      <motion.div
                        initial={{ opacity: 0 }}
                        whileHover={{ opacity: 1 }}
                        className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"
                      />
                      <Badge className="absolute bottom-3 left-3 bg-gradient-to-r from-amber-600 to-orange-600 text-white border-0 capitalize shadow-lg">
                        {property.property_type}
                      </Badge>
                      <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1">
                        <span className="text-xs font-bold text-amber-600">{item.recommendation_score}/5.0</span>
                      </div>
                    </div>
                    <CardContent className="p-4 relative z-10">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="h-4 w-4 mr-1 text-amber-500" />
                          {property.address
                            ? `${property.address}, ${property.city}`
                            : `${property.city}, ${property.state}`}
                        </div>
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                          <span className="text-sm font-medium">{property.average_rating || "New"}</span>
                          {property.review_count && (
                            <span className="text-sm text-gray-500 ml-1">({property.review_count})</span>
                          )}
                        </div>
                      </div>

                      <h3 className="font-semibold text-gray-900 mb-2 group-hover:bg-gradient-to-r group-hover:from-amber-600 group-hover:to-orange-600 group-hover:bg-clip-text group-hover:text-transparent transition-all duration-300">
                        {property.title}
                      </h3>

                      <div className="flex items-center gap-2 mb-3">
                        {property.amenities?.slice(0, 3).map((amenity:any) => (
                          <div key={amenity} className="flex items-center text-xs text-gray-500">
                            {amenity === "WiFi" && <Wifi className="h-3 w-3 mr-1" />}
                            {amenity === "Kitchen" && <Utensils className="h-3 w-3 mr-1" />}
                            {amenity === "Parking" && <Car className="h-3 w-3 mr-1" />}
                            {amenity}
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-lg font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                            ${property.price_per_night}
                          </span>
                          <span className="text-sm text-gray-500"> / night</span>
                        </div>
                      </div>
                    </CardContent>
                  </Link>
                </Card>
              </motion.div>
            )
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Link href="/search">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <Button
                variant="outline"
                size="lg"
                className="bg-white/80 backdrop-blur-sm border-gray-200 hover:bg-gradient-to-r hover:from-amber-600 hover:to-orange-600 hover:text-white hover:border-transparent transition-all duration-300 shadow-lg"
              >
                View More Recommendations
              </Button>
            </motion.div>
          </Link>
        </motion.div>
      </div>

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            x: [0, 50, 0],
            y: [0, -30, 0],
          }}
          transition={{
            duration: 15,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
          className="absolute top-20 right-20 w-32 h-32 bg-gradient-to-br from-amber-300/20 to-orange-300/20 rounded-full blur-xl"
        />
        <motion.div
          animate={{
            x: [0, -40, 0],
            y: [0, 40, 0],
          }}
          transition={{
            duration: 18,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
          className="absolute bottom-20 left-20 w-24 h-24 bg-gradient-to-tr from-red-300/20 to-amber-300/20 rounded-full blur-xl"
        />
      </div>
    </section>
  )
}
