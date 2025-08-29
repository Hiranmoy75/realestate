"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Grid3X3 } from "lucide-react"
import { getPropertyImage } from "@/lib/utils/pexels-api"

interface PropertyGalleryProps {
  images: string[]
  title: string
  propertyType?: string
  location?: string
}

export function PropertyGallery({ images, title, propertyType, location }: PropertyGalleryProps) {
  const [currentImage, setCurrentImage] = useState(0)
  const [enhancedImages, setEnhancedImages] = useState<string[]>(images)

  useEffect(() => {
    const enhanceImages = async () => {
      if (images.length === 0 || images.every((img) => !img || img.includes("placeholder"))) {
        try {
          // Generate multiple images for gallery
          const pexelsImages = await Promise.all([
            getPropertyImage(propertyType || "luxury home", location),
            getPropertyImage(`${propertyType || "modern"} interior`, location),
            getPropertyImage(`${propertyType || "luxury"} bedroom`, location),
            getPropertyImage(`${propertyType || "modern"} kitchen`, location),
          ])

          const validImages = pexelsImages.filter((img) => img && !img.includes("placeholder"))
          if (validImages.length > 0) {
            setEnhancedImages(validImages)
          }
        } catch (error) {
          console.error("Error fetching Pexels images for gallery:", error)
        }
      }
    }

    enhanceImages()
  }, [images, propertyType, location])

  const nextImage = () => {
    setCurrentImage((prev) => (prev + 1) % enhancedImages.length)
  }

  const prevImage = () => {
    setCurrentImage((prev) => (prev - 1 + enhancedImages.length) % enhancedImages.length)
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold text-gray-900">{title}</h1>

      <div className="relative">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 h-96">
          {/* Main image */}
          <div className="md:col-span-2 relative overflow-hidden rounded-lg">
            <img
              src={enhancedImages[currentImage] || "/placeholder.svg"}
              alt={`${title} - Image ${currentImage + 1}`}
              className="w-full h-full object-cover"
            />
            {enhancedImages.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 left-2 bg-white/80 hover:bg-white"
                  onClick={prevImage}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                  onClick={nextImage}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>

          {/* Thumbnail grid */}
          <div className="md:col-span-2 grid grid-cols-2 gap-2">
            {enhancedImages.slice(0, 4).map((image, index) => (
              <div
                key={index}
                className={`relative overflow-hidden rounded-lg cursor-pointer ${
                  index === currentImage ? "ring-2 ring-blue-500" : ""
                }`}
                onClick={() => setCurrentImage(index)}
              >
                <img
                  src={image || "/placeholder.svg"}
                  alt={`${title} - Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover hover:scale-105 transition-transform"
                />
              </div>
            ))}
          </div>
        </div>

        <Button variant="outline" className="absolute bottom-4 right-4 bg-white" size="sm">
          <Grid3X3 className="h-4 w-4 mr-2" />
          Show all photos
        </Button>
      </div>
    </div>
  )
}
