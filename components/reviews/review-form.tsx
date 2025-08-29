"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Star, MapPin } from "lucide-react"
import { useRouter } from "next/navigation"
import { createReview } from "@/lib/actions/reviews"
import { useToast } from "@/hooks/use-toast"

interface ReviewFormProps {
  trip: any
  user: any
}

export function ReviewForm({ trip, user }: ReviewFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reviewData, setReviewData] = useState({
    rating: 0,
    comment: "",
    cleanliness: 0,
    accuracy: 0,
    checkin: 0,
    communication: 0,
    location: 0,
    value: 0,
  })

  const categories = [
    { key: "cleanliness", label: "Cleanliness" },
    { key: "accuracy", label: "Accuracy" },
    { key: "checkin", label: "Check-in" },
    { key: "communication", label: "Communication" },
    { key: "location", label: "Location" },
    { key: "value", label: "Value" },
  ]

  const handleRatingChange = (category: string, rating: number) => {
    setReviewData((prev) => ({ ...prev, [category]: rating }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (reviewData.rating === 0) {
        throw new Error("Please provide an overall rating")
      }

      if (!reviewData.comment.trim()) {
        throw new Error("Please write a review comment")
      }

      await createReview({
        property_id: trip.property.id,
        booking_id: trip.id,
        rating: reviewData.rating,
        cleanliness_rating: reviewData.cleanliness,
        accuracy_rating: reviewData.accuracy,
        checkin_rating: reviewData.checkin,
        communication_rating: reviewData.communication,
        location_rating: reviewData.location,
        value_rating: reviewData.value,
        comment: reviewData.comment.trim(),
      })

      toast({
        title: "Review submitted!",
        description: "Thank you for sharing your experience.",
      })

      router.push("/trips")
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to submit review"
      setError(errorMessage)
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const StarRating = ({ rating, onRatingChange }: { rating: number; onRatingChange: (rating: number) => void }) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button key={star} type="button" onClick={() => onRatingChange(star)} className="focus:outline-none">
            <Star
              className={`h-6 w-6 ${
                star <= rating ? "text-yellow-400 fill-current" : "text-gray-300"
              } hover:text-yellow-400 transition-colors`}
            />
          </button>
        ))}
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <p className="text-red-600 text-sm">{error}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-6">
          <div className="flex space-x-4 mb-6">
            <img
              src={trip.property.image || "/placeholder.svg"}
              alt={trip.property.title}
              className="w-20 h-20 rounded-lg object-cover"
            />
            <div>
              <h3 className="font-semibold text-lg">{trip.property.title}</h3>
              <div className="flex items-center text-gray-600">
                <MapPin className="h-4 w-4 mr-1" />
                {trip.property.location}
              </div>
              <p className="text-sm text-gray-500">
                {new Date(trip.checkIn).toLocaleDateString()} - {new Date(trip.checkOut).toLocaleDateString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Overall rating</CardTitle>
        </CardHeader>
        <CardContent>
          <StarRating rating={reviewData.rating} onRatingChange={(rating) => handleRatingChange("rating", rating)} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Rate specific aspects</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {categories.map((category) => (
            <div key={category.key} className="flex items-center justify-between">
              <Label className="text-sm font-medium">{category.label}</Label>
              <StarRating
                rating={reviewData[category.key as keyof typeof reviewData] as number}
                onRatingChange={(rating) => handleRatingChange(category.key, rating)}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Write your review</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Share details about your stay..."
            value={reviewData.comment}
            onChange={(e) => setReviewData((prev) => ({ ...prev, comment: e.target.value }))}
            className="min-h-32"
            required
          />
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading || reviewData.rating === 0}>
          {loading ? "Submitting..." : "Submit Review"}
        </Button>
      </div>
    </form>
  )
}
