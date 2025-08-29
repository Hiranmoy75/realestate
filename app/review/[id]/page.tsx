import { redirect } from "next/navigation"
import { getUser } from "@/lib/auth"
import { MainLayout } from "@/components/layout/main-layout"
import { ReviewForm } from "@/components/reviews/review-form"
import { createClient } from "@/lib/supabase/server"

interface ReviewPageProps {
  params: { id: string }
}

export default async function ReviewPage({ params }: ReviewPageProps) {
  const user = await getUser()

  if (!user) {
    redirect("/auth/login")
  }
  const supabase = await createClient()

  const { data: booking, error } = await supabase
    .from("bookings")
    .select(`
      *,
      properties (
        id,
        title,
        address,
        city,
        state
      )
    `)
    .eq("id", params.id)
    .eq("guest_id", user.id)
    // .eq("status", "completed")
   .maybeSingle();
  if (error || !booking) {
    redirect("/trips")
  }

  const trip = {
    id: booking.id,
    property: {
      id: booking.properties.id,
      title: booking.properties.title,
      location: `${booking.properties.city}, ${booking.properties.state}`,
      image: booking.properties.images?.[0] || "/placeholder.svg",
    },
    checkIn: booking.check_in_date,
    checkOut: booking.check_out_date,
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Write a review</h1>
            <p className="text-gray-600">Share your experience with future guests</p>
          </div>
          <ReviewForm trip={trip} user={user} />
        </div>
      </div>
    </MainLayout>
  )
}
