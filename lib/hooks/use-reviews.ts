"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { createReview, getPropertyReviews } from "@/lib/actions/reviews"
import { useToast } from "@/hooks/use-toast"

export function usePropertyReviews(propertyId: string) {
  return useQuery({
    queryKey: ["reviews", propertyId],
    queryFn: () => getPropertyReviews(propertyId),
    enabled: !!propertyId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })
}

export function useCreateReview() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: createReview,
    onSuccess: (data, variables) => {
      // Invalidate reviews for the property
      queryClient.invalidateQueries({ queryKey: ["reviews", variables.property_id] })
      // Invalidate properties to update ratings
      queryClient.invalidateQueries({ queryKey: ["properties"] })
      toast({
        title: "Review submitted!",
        description: "Thank you for sharing your experience.",
      })
    },
    onError: (error) => {
      toast({
        title: "Review failed",
        description: error.message || "Failed to submit review. Please try again.",
        variant: "destructive",
      })
    },
  })
}
