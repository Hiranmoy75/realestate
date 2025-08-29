import { redirect } from "next/navigation"
import { getUser } from "@/lib/auth"
import { MainLayout } from "@/components/layout/main-layout"
import { DashboardContent } from "@/components/dashboard/dashboard-content"

export default async function DashboardPage() {
  const user = await getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <MainLayout>
      <DashboardContent user={user} />
    </MainLayout>
  )
}
