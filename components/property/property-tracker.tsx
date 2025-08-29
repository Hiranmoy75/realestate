"use client"

import { useEffect } from "react"
import { addViewedProperty } from "@/lib/utils/local-storage"

interface PropertyTrackerProps {
  property: {
    id: string
    title: string
    price: number
    address?: string
    city?: string
    state?: string
    image_url?: string
    property_type: string
  }
}

export function PropertyTracker({ property }: PropertyTrackerProps) {
  useEffect(() => {
    // Track property view after a short delay to ensure user is actually viewing
    const timer = setTimeout(() => {
      addViewedProperty({
        id: property.id,
        title: property.title,
        price: property.price,
        location: `${property.city || ""}, ${property.state || ""}`.trim().replace(/^,\s*/, ""),
        image_url: property.image_url,
        property_type: property.property_type,
      })
    }, 2000) // 2 second delay

    return () => clearTimeout(timer)
  }, [property])

  return null // This component doesn't render anything
}
