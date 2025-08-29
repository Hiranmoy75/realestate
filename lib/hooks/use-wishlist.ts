"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { getUserWishlist, toggleWishlist } from "@/lib/actions/wishlist"
import { useToast } from "@/hooks/use-toast"

export function useWishlist(userId?: string) {
  return useQuery({
    queryKey: ["wishlist", userId],
    queryFn: () => getUserWishlist(userId!),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })
}

export function useToggleWishlist() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ propertyId, userId }: { propertyId: string; userId: string }) => toggleWishlist(propertyId, userId),
    onSuccess: (data, variables) => {
      // Invalidate wishlist
      queryClient.invalidateQueries({ queryKey: ["wishlist", variables.userId] })
      toast({
        title: data.added ? "Added to wishlist" : "Removed from wishlist",
        description: data.added ? "Property saved to your wishlist" : "Property removed from wishlist",
      })
    },
    onError: (error) => {
      toast({
        title: "Wishlist update failed",
        description: error.message || "Failed to update wishlist. Please try again.",
        variant: "destructive",
      })
    },
  })
}
