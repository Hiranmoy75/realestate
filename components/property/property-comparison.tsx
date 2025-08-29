"use client"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { X, Plus, Star, MapPin, Users, Bed, Bath, Square } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Property {
  id: string
  title: string
  location: string
  price: number
  property_type: string
  bedrooms: number
  bathrooms: number
  guests: number
  area?: number
  rating?: number
  image_url?: string
  amenities?: string[]
}

interface PropertyComparisonProps {
  isOpen: boolean
  onClose: () => void
  properties: Property[]
  onRemoveProperty: (propertyId: string) => void
}

export function PropertyComparison({ isOpen, onClose, properties, onRemoveProperty }: PropertyComparisonProps) {
  const { toast } = useToast()

  const handleRemoveProperty = (propertyId: string) => {
    onRemoveProperty(propertyId)
    toast({
      title: "Property removed",
      description: "Property removed from comparison",
    })
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Property Comparison</h2>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="p-6">
              {properties.length === 0 ? (
                <div className="text-center py-12">
                  <Plus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No properties to compare. Add properties to get started.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {properties.map((property) => (
                    <Card key={property.id} className="relative">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-2 right-2 z-10"
                        onClick={() => handleRemoveProperty(property.id)}
                      >
                        <X className="h-4 w-4" />
                      </Button>

                      <CardHeader className="pb-3">
                        <div className="aspect-video bg-gray-100 rounded-lg mb-3 overflow-hidden">
                          <img
                            src={property.image_url || "/placeholder.svg?height=200&width=300"}
                            alt={property.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <CardTitle className="text-lg">{property.title}</CardTitle>
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="h-4 w-4 mr-1" />
                          {property.location}
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        <div className="text-2xl font-bold text-primary">${property.price}/night</div>

                        <Badge variant="secondary">{property.property_type}</Badge>

                        {property.rating && (
                          <div className="flex items-center">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 mr-1" />
                            <span className="font-medium">{property.rating}</span>
                          </div>
                        )}

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Bedrooms</span>
                            <div className="flex items-center">
                              <Bed className="h-4 w-4 mr-1" />
                              {property.bedrooms}
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Bathrooms</span>
                            <div className="flex items-center">
                              <Bath className="h-4 w-4 mr-1" />
                              {property.bathrooms}
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Guests</span>
                            <div className="flex items-center">
                              <Users className="h-4 w-4 mr-1" />
                              {property.guests}
                            </div>
                          </div>
                          {property.area && (
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-600">Area</span>
                              <div className="flex items-center">
                                <Square className="h-4 w-4 mr-1" />
                                {property.area} sq ft
                              </div>
                            </div>
                          )}
                        </div>

                        {property.amenities && property.amenities.length > 0 && (
                          <div>
                            <h4 className="font-medium mb-2">Amenities</h4>
                            <div className="flex flex-wrap gap-1">
                              {property.amenities.slice(0, 3).map((amenity, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {amenity}
                                </Badge>
                              ))}
                              {property.amenities.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{property.amenities.length - 3} more
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
