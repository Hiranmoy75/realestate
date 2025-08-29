"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Eye, Clock, MapPin, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ClientLayout } from "@/components/layout/client-layout"
import { getViewedProperties, clearViewedProperties, type ViewedProperty } from "@/lib/utils/local-storage"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"

export default function CurrentlySeenPage() {
  const [viewedProperties, setViewedProperties] = useState<ViewedProperty[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const properties = getViewedProperties()
    setViewedProperties(properties)
    setIsLoading(false)
  }, [])

  const handleClearAll = () => {
    clearViewedProperties()
    setViewedProperties([])
  }

  if (isLoading) {
    return (
      <ClientLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12">
          <div className="container mx-auto px-4">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-gray-200 rounded w-1/4"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-64 bg-gray-200 rounded-lg"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </ClientLayout>
    )
  }

  return (
    <ClientLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-12">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Eye className="h-8 w-8 text-blue-600" />
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Currently Seen</h1>
                  <p className="text-gray-600">Properties you've recently viewed</p>
                </div>
              </div>
              {viewedProperties.length > 0 && (
                <Button
                  onClick={handleClearAll}
                  variant="outline"
                  size="sm"
                  className="flex items-center space-x-2 bg-transparent"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Clear All</span>
                </Button>
              )}
            </div>
          </motion.div>

          {viewedProperties.length === 0 ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-16">
              <Eye className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">No properties viewed yet</h2>
              <p className="text-gray-600 mb-6">Start exploring properties to see them here</p>
              <Link href="/search">
                <Button>Browse Properties</Button>
              </Link>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {viewedProperties.map((property, index) => (
                <motion.div
                  key={property.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link href={`/property/${property.id}`}>
                    <Card className="group hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden">
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={
                            property.image_url ||
                            `/placeholder.svg?height=200&width=300&query=${encodeURIComponent(property.title)}`
                          }
                          alt={property.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-3 left-3">
                          <Badge variant="secondary" className="bg-white/90 text-gray-700">
                            {property.property_type}
                          </Badge>
                        </div>
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-semibold text-lg mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                          {property.title}
                        </h3>
                        <div className="flex items-center text-gray-600 mb-2">
                          <MapPin className="h-4 w-4 mr-1" />
                          <span className="text-sm line-clamp-1">{property.location}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-xl font-bold text-blue-600">${property.price.toLocaleString()}</span>
                          <div className="flex items-center text-gray-500 text-sm">
                            <Clock className="h-4 w-4 mr-1" />
                            <span>{formatDistanceToNow(new Date(property.viewedAt), { addSuffix: true })}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </ClientLayout>
  )
}
