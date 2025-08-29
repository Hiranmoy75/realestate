import { redirect } from "next/navigation"
import { getUser } from "@/lib/auth"
import { MainLayout } from "@/components/layout/main-layout"
import { PropertyForm } from "@/components/host/property-form"

export default async function NewPropertyPage() {
  const user = await getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Add New Property</h1>
            <p className="text-gray-600">Fill in the details to list your property</p>
          </div>
          <PropertyForm />
        </div>
      </div>
    </MainLayout>
  )
}
