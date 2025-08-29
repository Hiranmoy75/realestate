"use client"

import type React from "react"

import { Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toggleWishlist } from "@/lib/actions/wishlist"
import { useState, useTransition } from "react"
import { toast } from "sonner"

interface WishlistButtonProps {
  propertyId: string
  isInWishlist?: boolean
  className?: string
}

export function WishlistButton({ propertyId, isInWishlist = false, className }: WishlistButtonProps) {
  const [isWishlisted, setIsWishlisted] = useState(isInWishlist)
  const [isPending, startTransition] = useTransition()

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault() // Prevent navigation when clicking the heart button
    e.stopPropagation()

    startTransition(async () => {
      try {
        const added = await toggleWishlist(propertyId)
        setIsWishlisted(added)
        toast.success(added ? "Added to wishlist" : "Removed from wishlist")
      } catch (error) {
        console.error("Error toggling wishlist:", error)
        toast.error("Failed to update wishlist")
      }
    })
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className={`h-8 w-8 p-0 bg-white/80 hover:bg-white/90 backdrop-blur-sm rounded-full ${className}`}
      onClick={handleToggleWishlist}
      disabled={isPending}
    >
      <Heart
        className={`h-4 w-4 transition-colors ${
          isWishlisted ? "fill-red-500 text-red-500" : "text-gray-600 hover:text-red-500"
        }`}
      />
    </Button>
  )
}
