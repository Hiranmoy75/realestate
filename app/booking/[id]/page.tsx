import { redirect } from "next/navigation"
import { getUser } from "@/lib/auth"
import { MainLayout } from "@/components/layout/main-layout"
import { BookingForm } from "@/components/booking/booking-form"
import { createClient } from "@/lib/supabase"

interface BookingPageProps {
  params: { id: string }
}

export default async function BookingPage({ params }: BookingPageProps) {
  const user = await getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Fetch real property data from database
  const supabase = await createClient()
  const { data: property, error } = await supabase
    .from("properties")
    .select(`
      *,
      users:host_id (
        first_name,
        last_name,
        avatar_url
      )
    `)
    .eq("id", params.id)
    .single()

  if (error || !property) {
    redirect("/")
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Confirm and pay</h1>
          <BookingForm property={property} user={user} />
        </div>
      </div>
    </MainLayout>
  )
}
