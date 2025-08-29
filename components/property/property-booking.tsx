"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Star, Calendar, Users } from "lucide-react"
import { useRouter } from "next/navigation"

interface PropertyBookingProps {
  property: any
}

export function PropertyBooking({ property }: PropertyBookingProps) {
  const router = useRouter()
  const [checkIn, setCheckIn] = useState("")
  const [checkOut, setCheckOut] = useState("")
  const [guests, setGuests] = useState("1")

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  const nights = calculateNights()
  const subtotal = nights * property.price
  const serviceFee = Math.round(subtotal * 0.14)
  const total = subtotal + serviceFee

  const handleReserve = () => {
    if (checkIn && checkOut) {
      const params = new URLSearchParams({
        checkin: checkIn,
        checkout: checkOut,
        guests: guests,
      })
      router.push(`/booking/${property.id}?${params.toString()}`)
    }
  }

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold">${property.price}</span>
            <span className="text-gray-600"> / night</span>
          </div>
          <div className="flex items-center">
            <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
            <span className="font-medium">{property.rating}</span>
            <span className="text-gray-500 ml-1">({property.reviews})</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label htmlFor="checkin" className="flex items-center text-sm font-medium mb-1">
              <Calendar className="h-4 w-4 mr-1" />
              Check-in
            </Label>
            <Input id="checkin" type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="checkout" className="flex items-center text-sm font-medium mb-1">
              <Calendar className="h-4 w-4 mr-1" />
              Check-out
            </Label>
            <Input id="checkout" type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
          </div>
        </div>

        <div>
          <Label htmlFor="guests" className="flex items-center text-sm font-medium mb-1">
            <Users className="h-4 w-4 mr-1" />
            Guests
          </Label>
          <Select value={guests} onValueChange={setGuests}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[...Array(property.guests)].map((_, i) => (
                <SelectItem key={i + 1} value={String(i + 1)}>
                  {i + 1} guest{i > 0 ? "s" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button onClick={handleReserve} size="lg" className="w-full" disabled={!checkIn || !checkOut}>
          Reserve
        </Button>

        {nights > 0 && (
          <div className="space-y-2 pt-4 border-t">
            <div className="flex justify-between text-sm">
              <span>
                ${property.price} x {nights} nights
              </span>
              <span>${subtotal}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Service fee</span>
              <span>${serviceFee}</span>
            </div>
            <div className="flex justify-between font-semibold pt-2 border-t">
              <span>Total</span>
              <span>${total}</span>
            </div>
          </div>
        )}

        <p className="text-xs text-gray-500 text-center">You won't be charged yet</p>
      </CardContent>
    </Card>
  )
}
