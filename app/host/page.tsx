import { redirect } from "next/navigation"
import { getUser } from "@/lib/auth"
import { MainLayout } from "@/components/layout/main-layout"
import { HostDashboard } from "@/components/host/host-dashboard"

export default async function HostPage() {
  const user = await getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <MainLayout>
      <HostDashboard user={user} />
    </MainLayout>
  )
}
