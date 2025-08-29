"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { createBooking, getUserBookings } from "@/lib/actions/bookings"
import { useToast } from "@/hooks/use-toast"

export function useBookings(userId?: string) {
  return useQuery({
    queryKey: ["bookings", userId],
    queryFn: () => getUserBookings(userId!),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })
}

export function useCreateBooking() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: createBooking,
    onSuccess: (data) => {
      // Invalidate and refetch bookings
      queryClient.invalidateQueries({ queryKey: ["bookings"] })
      toast({
        title: "Booking confirmed!",
        description: "Your reservation has been successfully created.",
      })
    },
    onError: (error) => {
      toast({
        title: "Booking failed",
        description: error.message || "Failed to create booking. Please try again.",
        variant: "destructive",
      })
    },
  })
}
