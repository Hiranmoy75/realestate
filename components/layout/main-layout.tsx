import type React from "react"
import { getUser } from "@/lib/auth"
import { Header } from "./header"
import { Footer } from "./footer"

interface MainLayoutProps {
  children: React.ReactNode
  showFooter?: boolean
}

export async function MainLayout({ children, showFooter = true }: MainLayoutProps) {
  const user = await getUser()

  return (
    <div className="min-h-screen flex flex-col">
      <Header user={user} />
      <main className="flex-1">{children}</main>
      {showFooter && <Footer />}
    </div>
  )
}
