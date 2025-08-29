"use client"

import type React from "react"
import { createBooking } from "@/lib/actions/bookings"
import { toast } from "@/hooks/use-toast"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Star, MapPin, CreditCard, Shield } from "lucide-react"
import { useRouter } from "next/navigation"

interface BookingFormProps {
  property: any
  user: any
}

export function BookingForm({ property, user }: BookingFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [bookingData, setBookingData] = useState({
    checkIn: "",
    checkOut: "",
    guests: "2",
    message: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardName: "",
  })

  const calculateNights = () => {
    if (!bookingData.checkIn || !bookingData.checkOut) return 0
    const start = new Date(bookingData.checkIn)
    const end = new Date(bookingData.checkOut)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  const nights = calculateNights()
  const propertyPrice = Number(property?.price_per_night || property?.price || 0)

  const subtotal = nights * propertyPrice
  const serviceFee = Math.round(subtotal * 0.14)
  const taxes = Math.round(subtotal * 0.08)
  const total = subtotal + serviceFee + taxes

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      await createBooking({
        property_id: property.id,
        check_in_date: bookingData.checkIn,
        check_out_date: bookingData.checkOut,
        guests_count: Number.parseInt(bookingData.guests),
        total_price: total,
        message: bookingData.message, // Added message to booking data
      })

      toast({
        title: "Booking confirmed!",
        description: "Your reservation has been successfully created.",
      })

      router.push("/booking/confirmation")
    } catch (error) {
      console.error("Booking error:", error)
      toast({
        title: "Booking failed",
        description: "There was an error creating your reservation. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Booking Form */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Your trip</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="checkin">Check-in</Label>
                <Input
                  id="checkin"
                  type="date"
                  value={bookingData.checkIn}
                  onChange={(e) => setBookingData((prev) => ({ ...prev, checkIn: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="checkout">Check-out</Label>
                <Input
                  id="checkout"
                  type="date"
                  value={bookingData.checkOut}
                  onChange={(e) => setBookingData((prev) => ({ ...prev, checkOut: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="guests">Guests</Label>
              <Input
                id="guests"
                type="number"
                min="1"
                max="8"
                value={bookingData.guests}
                onChange={(e) => setBookingData((prev) => ({ ...prev, guests: e.target.value }))}
                required
              />
            </div>

            <div>
              <Label htmlFor="message">Message to host (optional)</Label>
              <Textarea
                id="message"
                placeholder="Tell your host about your trip..."
                value={bookingData.message}
                onChange={(e) => setBookingData((prev) => ({ ...prev, message: e.target.value }))}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CreditCard className="h-5 w-5 mr-2" />
              Payment information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="cardNumber">Card number</Label>
              <Input
                id="cardNumber"
                placeholder="1234 5678 9012 3456"
                value={bookingData.cardNumber}
                onChange={(e) => setBookingData((prev) => ({ ...prev, cardNumber: e.target.value }))}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="expiryDate">Expiry date</Label>
                <Input
                  id="expiryDate"
                  placeholder="MM/YY"
                  value={bookingData.expiryDate}
                  onChange={(e) => setBookingData((prev) => ({ ...prev, expiryDate: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="cvv">CVV</Label>
                <Input
                  id="cvv"
                  placeholder="123"
                  value={bookingData.cvv}
                  onChange={(e) => setBookingData((prev) => ({ ...prev, cvv: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="cardName">Name on card</Label>
              <Input
                id="cardName"
                placeholder="John Doe"
                value={bookingData.cardName}
                onChange={(e) => setBookingData((prev) => ({ ...prev, cardName: e.target.value }))}
                required
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <Shield className="h-4 w-4" />
          <span>Your payment information is secure and encrypted</span>
        </div>
      </div>

      {/* Booking Summary */}
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex space-x-4 mb-6">
              <img
                src={property.image_url || "/placeholder.svg"}
                alt={property.title}
                className="w-20 h-20 rounded-lg object-cover"
              />
              <div className="flex-1">
                <h3 className="font-semibold text-lg">{property.title}</h3>
                <div className="flex items-center text-gray-600 mb-2">
                  <MapPin className="h-4 w-4 mr-1" />
                  {property.city}, {property.state}
                </div>
                <div className="flex items-center">
                  <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                  <span className="font-medium">{property.rating || 4.8}</span>
                  <span className="text-gray-500 ml-1">(reviews)</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3 mb-6">
              <Avatar>
                <AvatarImage
                  src={property.users?.avatar_url || "/placeholder.svg"}
                  alt={`${property.users?.first_name} ${property.users?.last_name}`}
                />
                <AvatarFallback>{property.users?.first_name?.charAt(0) || "H"}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">
                  Hosted by {property.users?.first_name} {property.users?.last_name}
                </p>
                <p className="text-sm text-gray-600">Host</p>
              </div>
            </div>

            <Separator className="my-6" />

            <div className="space-y-4">
              <h4 className="font-semibold">Price details</h4>

              {nights > 0 ? (
                propertyPrice > 0 ? (
                  <>
                    <div className="flex justify-between">
                      <span>
                        ${propertyPrice} x {nights} nights
                      </span>
                      <span>${subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Service fee</span>
                      <span>${serviceFee}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Taxes</span>
                      <span>${taxes}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total (USD)</span>
                      <span>${total}</span>
                    </div>
                  </>
                ) : (
                  <div className="text-center text-red-500 py-4">
                    Property price not available. Please contact the host.
                  </div>
                )
              ) : (
                <div className="text-center text-gray-500 py-4">Select check-in and check-out dates to see pricing</div>
              )}
            </div>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit}>
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={
              loading ||
              !bookingData.checkIn ||
              !bookingData.checkOut ||
              nights === 0 ||
              propertyPrice === 0 ||
              !bookingData.cardNumber ||
              !bookingData.expiryDate ||
              !bookingData.cvv ||
              !bookingData.cardName
            }
          >
            {loading
              ? "Processing..."
              : total > 0 && propertyPrice > 0
                ? `Confirm and pay $${total}`
                : nights > 0 && propertyPrice === 0
                  ? "Price unavailable - Contact host"
                  : "Select dates to continue"}
          </Button>
        </form>

        <p className="text-xs text-gray-500 text-center">
          By selecting the button above, I agree to the Host's House Rules, Ground rules for guests, and RealEstate
          Pro's Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  )
}
