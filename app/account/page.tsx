import { redirect } from "next/navigation"
import { getUser } from "@/lib/auth"
import { MainLayout } from "@/components/layout/main-layout"
import { AccountProfile } from "@/components/account/account-profile"

export default async function AccountPage() {
  const user = await getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Account</h1>
            <p className="text-gray-600">Manage your profile and account settings</p>
          </div>
          <AccountProfile user={user} />
        </div>
      </div>
    </MainLayout>
  )
}
