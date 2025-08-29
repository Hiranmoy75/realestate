import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Star, Plus } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { getUser } from "@/lib/auth"
import Link from "next/link"

interface PropertyReviewsProps {
  propertyId: string
  rating: number
  reviewCount: number
}

export async function PropertyReviews({ propertyId, rating, reviewCount }: PropertyReviewsProps) {
  const supabase = await createClient()
  const user = await getUser()

  // Fetch reviews with user information
  const { data: reviews } = await supabase
    .from("reviews")
    .select(`
      *,
      users!reviews_reviewer_id_fkey (
        first_name,
        last_name,
        avatar_url
      )
    `)
    .eq("property_id", propertyId)
    .order("created_at", { ascending: false })
    .limit(3)

  let userCanReview = false
  let reviewableBookingId = null

  if (user) {
    const { data: userBookings } = await supabase
      .from("bookings")
      .select(`
        id,
        check_out_date,
        reviews (id)
      `)
      .eq("property_id", propertyId)
      .eq("guest_id", user.id)
      .lt("check_out_date", new Date().toISOString())

    // Find a completed booking without a review
    const reviewableBooking = userBookings?.find((booking) => !booking.reviews || booking.reviews.length === 0)

    if (reviewableBooking) {
      userCanReview = true
      reviewableBookingId = reviewableBooking.id
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    })
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center">
            <Star className="h-5 w-5 text-yellow-400 fill-current mr-2" />
            {rating > 0 ? rating.toFixed(1) : "New"} · {reviewCount} reviews
          </CardTitle>
          {userCanReview && reviewableBookingId && (
            <Link href={`/review/${reviewableBookingId}`}>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-1" />
                Write Review
              </Button>
            </Link>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {reviews && reviews.length > 0 ? (
          reviews.map((review) => (
            <div key={review.id} className="space-y-3">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarImage
                    src={review.users?.avatar_url || "/placeholder.svg"}
                    alt={`${review.users?.first_name} ${review.users?.last_name}`}
                  />
                  <AvatarFallback>{review.users?.first_name?.charAt(0) || "U"}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">
                    {`${review.users?.first_name || ""} ${review.users?.last_name || ""}`.trim() || "Anonymous"}
                  </p>
                  <p className="text-sm text-gray-500">{formatDate(review.created_at)}</p>
                </div>
              </div>

              <div className="flex items-center mb-2">
                {[...Array(review.rating)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                ))}
              </div>

              <p className="text-gray-700">{review.comment}</p>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500">No reviews yet</p>
            <p className="text-sm text-gray-400">Be the first to leave a review!</p>
            {userCanReview && reviewableBookingId && (
              <Link href={`/review/${reviewableBookingId}`}>
                <Button className="mt-4 bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-1" />
                  Write the First Review
                </Button>
              </Link>
            )}
          </div>
        )}

        {reviewCount > 3 && (
          <Button variant="outline" className="w-full bg-transparent">
            Show all {reviewCount} reviews
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
