import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, Calendar, MapPin, Users } from "lucide-react"
import Link from "next/link"

export default function BookingConfirmationPage() {
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center">
          <div className="mb-8">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Booking confirmed!</h1>
            <p className="text-gray-600">Your reservation has been successfully created.</p>
          </div>

          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Booking ID</span>
                  <span className="text-gray-600">#RE123456789</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Property</span>
                  <span className="text-gray-600">Modern Downtown Apartment</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Location</span>
                  <span className="text-gray-600 flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    New York, NY
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Dates</span>
                  <span className="text-gray-600 flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    Mar 15 - Mar 18, 2024
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Guests</span>
                  <span className="text-gray-600 flex items-center">
                    <Users className="h-4 w-4 mr-1" />2 guests
                  </span>
                </div>
                <div className="flex items-center justify-between font-semibold text-lg pt-4 border-t">
                  <span>Total paid</span>
                  <span>$546</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <p className="text-gray-600">
              A confirmation email has been sent to your email address. You can also view your booking details in your
              trips.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/trips">
                <Button>View My Trips</Button>
              </Link>
              <Link href="/">
                <Button variant="outline">Back to Home</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
