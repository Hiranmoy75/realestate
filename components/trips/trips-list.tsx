"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Star, MapPin, Calendar, Users, MessageCircle } from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { sendMessage } from "@/lib/actions/messages"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface TripsListProps {
  user: any
}

interface Trip {
  id: string
  property: {
    id: string
    title: string
    location: string
    image: string
  }
  checkIn: string
  checkOut: string
  guests: number
  total: number
  status: string
  bookingId: string
  canReview: boolean
  hasReviewed: boolean
}

export function TripsList({ user }: TripsListProps) {
  const [activeTab, setActiveTab] = useState("upcoming")
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)
  const [sendingMessage, setSendingMessage] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    fetchTrips()
  }, [user])

  const fetchTrips = async () => {
    if (!user) return

    const supabase = createClient()

    const { data: bookings, error } = await supabase
      .from("bookings")
      .select(`
        id,
        check_in_date,
        check_out_date,
        guests_count,
        total_price,
        status,
        created_at,
        properties (
          id,
          title,
          city,
          state,
          property_images (
            image_url,
            is_primary
          )
        ),
        reviews (
          id
        )
      `)
      .eq("guest_id", user.id)
      .order("check_in_date", { ascending: false })

    if (error) {
      console.error("Error fetching trips:", error)
      setLoading(false)
      return
    }

    const formattedTrips: Trip[] =
      bookings?.map((booking) => {
        const now = new Date()
        const checkOutDate = new Date(booking.check_out_date)
        const isCompleted = checkOutDate < now
        const hasReviewed = booking.reviews && booking.reviews.length > 0

        return {
          id: booking.id,
          property: {
            id: booking.properties.id,
            title: booking.properties.title,
            location: `${booking.properties.city}, ${booking.properties.state}`,
            image:
              booking.properties.property_images?.find((img) => img.is_primary)?.image_url ||
              booking.properties.property_images?.[0]?.image_url ||
              "/diverse-property-showcase.png",
          },
          checkIn: booking.check_in_date,
          checkOut: booking.check_out_date,
          guests: booking.guests_count,
          total: booking.total_price,
          status: isCompleted ? "completed" : "upcoming",
          bookingId: booking.id,
          canReview: isCompleted && !hasReviewed,
          hasReviewed: hasReviewed,
        }
      }) || []

    setTrips(formattedTrips)
    setLoading(false)
  }

  const upcomingTrips = trips.filter((trip) => trip.status === "upcoming")
  const completedTrips = trips.filter((trip) => trip.status === "completed")

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const handleContactHost = async (bookingId: string, propertyTitle: string) => {
    setSendingMessage(bookingId)
    try {
      const initialMessage = `Hi! I have a question about my booking for ${propertyTitle}. Could you please help me?`
      await sendMessage(bookingId, initialMessage)
      toast.success("Message sent to host!")
      router.push(`/inbox?conversation=${bookingId}`)
    } catch (error) {
      console.error("Error sending message:", error)
      toast.error("Failed to send message. Please try again.")
    } finally {
      setSendingMessage(null)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="overflow-hidden animate-pulse">
            <div className="md:flex">
              <div className="md:w-1/3 bg-gray-200 h-48"></div>
              <CardContent className="md:w-2/3 p-6">
                <div className="space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </div>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList className="grid w-full grid-cols-2 max-w-md">
        <TabsTrigger value="upcoming">Upcoming ({upcomingTrips.length})</TabsTrigger>
        <TabsTrigger value="completed">Past ({completedTrips.length})</TabsTrigger>
      </TabsList>

      <TabsContent value="upcoming" className="space-y-6">
        {upcomingTrips.length > 0 ? (
          upcomingTrips.map((trip) => (
            <Card key={trip.id} className="overflow-hidden">
              <div className="md:flex">
                <div className="md:w-1/3">
                  <img
                    src={trip.property.image || "/placeholder.svg"}
                    alt={trip.property.title}
                    className="w-full h-48 md:h-full object-cover"
                  />
                </div>
                <CardContent className="md:w-2/3 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <Badge className="mb-2">Upcoming</Badge>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">{trip.property.title}</h3>
                      <div className="flex items-center text-gray-600 mb-2">
                        <MapPin className="h-4 w-4 mr-1" />
                        {trip.property.location}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-sm">
                    <div className="flex items-center text-gray-600">
                      <Calendar className="h-4 w-4 mr-2" />
                      <div>
                        <p className="font-medium">Check-in</p>
                        <p>{formatDate(trip.checkIn)}</p>
                      </div>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Calendar className="h-4 w-4 mr-2" />
                      <div>
                        <p className="font-medium">Check-out</p>
                        <p>{formatDate(trip.checkOut)}</p>
                      </div>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Users className="h-4 w-4 mr-2" />
                      <div>
                        <p className="font-medium">Guests</p>
                        <p>{trip.guests}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Booking ID: {trip.bookingId.slice(0, 8)}...</p>
                      <p className="font-semibold">Total: ${trip.total}</p>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleContactHost(trip.bookingId, trip.property.title)}
                        disabled={sendingMessage === trip.bookingId}
                      >
                        <MessageCircle className="h-4 w-4 mr-1" />
                        {sendingMessage === trip.bookingId ? "Sending..." : "Contact Host"}
                      </Button>
                      <Link href={`/property/${trip.property.id}`}>
                        <Button variant="outline" size="sm">
                          View Property
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </div>
            </Card>
          ))
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">No upcoming trips</p>
            <Link href="/search">
              <Button>Start planning your next trip</Button>
            </Link>
          </div>
        )}
      </TabsContent>

      <TabsContent value="completed" className="space-y-6">
        {completedTrips.length > 0 ? (
          completedTrips.map((trip) => (
            <Card key={trip.id} className="overflow-hidden">
              <div className="md:flex">
                <div className="md:w-1/3">
                  <img
                    src={trip.property.image || "/placeholder.svg"}
                    alt={trip.property.title}
                    className="w-full h-48 md:h-full object-cover"
                  />
                </div>
                <CardContent className="md:w-2/3 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <Badge variant="secondary" className="mb-2">
                        Completed
                      </Badge>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">{trip.property.title}</h3>
                      <div className="flex items-center text-gray-600 mb-2">
                        <MapPin className="h-4 w-4 mr-1" />
                        {trip.property.location}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-sm">
                    <div className="flex items-center text-gray-600">
                      <Calendar className="h-4 w-4 mr-2" />
                      <div>
                        <p className="font-medium">Stayed</p>
                        <p>
                          {formatDate(trip.checkIn)} - {formatDate(trip.checkOut)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Users className="h-4 w-4 mr-2" />
                      <div>
                        <p className="font-medium">Guests</p>
                        <p>{trip.guests}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Booking ID: {trip.bookingId.slice(0, 8)}...</p>
                      <p className="font-semibold">Total: ${trip.total}</p>
                    </div>
                    <div className="flex space-x-2">
                      {trip.canReview ? (
                        <Link href={`/review/${trip.bookingId}`}>
                          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                            <Star className="h-4 w-4 mr-1" />
                            Write Review
                          </Button>
                        </Link>
                      ) : trip.hasReviewed ? (
                        <Button size="sm" variant="outline" disabled>
                          <Star className="h-4 w-4 mr-1 fill-yellow-400 text-yellow-400" />
                          Reviewed
                        </Button>
                      ) : null}
                      <Link href={`/property/${trip.property.id}`}>
                        <Button variant="outline" size="sm">
                          Book Again
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </div>
            </Card>
          ))
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">No past trips</p>
            <Link href="/search">
              <Button>Plan your first trip</Button>
            </Link>
          </div>
        )}
      </TabsContent>
    </Tabs>
  )
}
