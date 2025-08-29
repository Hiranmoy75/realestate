import { redirect } from "next/navigation"
import { getUser } from "@/lib/auth"
import { MainLayout } from "@/components/layout/main-layout"
import { TripsList } from "@/components/trips/trips-list"

export default async function TripsPage() {
  const user = await getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Your trips</h1>
            <p className="text-gray-600">Manage your bookings and past stays</p>
          </div>
          <TripsList user={user} />
        </div>
      </div>
    </MainLayout>
  )
}
