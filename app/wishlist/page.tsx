import { redirect } from "next/navigation"
import { getUser } from "@/lib/auth"
import { MainLayout } from "@/components/layout/main-layout"
import { WishlistGrid } from "@/components/wishlist/wishlist-grid"

export default async function WishlistPage() {
  const user = await getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Your Wishlist</h1>
            <p className="text-gray-600">Properties you've saved for later</p>
          </div>
          <WishlistGrid user={user} />
        </div>
      </div>
    </MainLayout>
  )
}
