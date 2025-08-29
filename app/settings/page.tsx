import { redirect } from "next/navigation"
import { getUser } from "@/lib/auth"
import { MainLayout } from "@/components/layout/main-layout"
import { SettingsForm } from "@/components/settings/settings-form"

export default async function SettingsPage() {
  const user = await getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
            <p className="text-gray-600">Manage your account preferences and privacy settings</p>
          </div>
          <SettingsForm user={user} />
        </div>
      </div>
    </MainLayout>
  )
}
