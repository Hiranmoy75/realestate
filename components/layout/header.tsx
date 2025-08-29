"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Search, Menu, Heart, User, Settings, LogOut, Home, Building, Eye, Bookmark, BarChart3 } from "lucide-react"
import { LogoutButton } from "@/components/auth/logout-button"

interface HeaderProps {
  user?: any
}

export function Header({ user }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2">
          <Building className="h-8 w-8 text-blue-600" />
          <span className="text-xl font-bold text-gray-900">RealEstate Pro</span>
        </Link>

        {/* Search Bar - Hidden on mobile */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              type="text"
              placeholder="Search properties, locations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4"
            />
          </div>
        </form>

        {/* Navigation */}
        <nav className="flex items-center space-x-4">
          {user ? (
            <>
              <Link href="/saved-searches" className="hidden md:block">
                <Button variant="ghost" size="sm">
                  Saved Searches
                </Button>
              </Link>

              {/* Currently Seen Link */}
              <Link href="/currently-seen" className="hidden md:block">
                <Button variant="ghost" size="sm">
                  Currently Seen
                </Button>
              </Link>

              {/* Predict Link */}
              <Link href="/predicts" className="hidden md:block">
                <Button variant="ghost" size="sm">
                  Predict
                </Button>
              </Link>

              {/* Host Link */}
              <Link href="/host" className="hidden md:block">
                <Button variant="ghost" size="sm">
                  Become a Host
                </Button>
              </Link>

              {/* Wishlist */}
              <Link href="/wishlist">
                <Button variant="ghost" size="sm" className="hidden md:flex items-center space-x-1">
                  <Heart className="h-4 w-4" />
                  <span>Wishlist</span>
                </Button>
              </Link>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10">
                      <AvatarImage
                        src={
    user.user_metadata?.avatar_url ||
    `https://api.dicebear.com/5.x/initials/svg?seed=${encodeURIComponent(
      user.user_metadata?.full_name || "Current User"
    )}`
  }
                        alt={user.user_metadata?.full_name}
                      />
                      <AvatarFallback>
                        {user.user_metadata?.full_name?.charAt(0) || user.email?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      <p className="font-medium">{user.user_metadata?.full_name || "User"}</p>
                      <p className="w-[200px] truncate text-sm text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/account" className="flex items-center">
                      <User className="mr-2 h-4 w-4" />
                      Account
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/trips" className="flex items-center">
                      <Home className="mr-2 h-4 w-4" />
                      My Trips
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/host/properties" className="flex items-center">
                      <Building className="mr-2 h-4 w-4" />
                      My Properties
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/host/analytics" className="flex items-center">
                      <BarChart3 className="mr-2 h-4 w-4" />
                      Property Analytics
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/settings" className="flex items-center">
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <LogoutButton variant="ghost" className="w-full justify-start p-0 h-auto font-normal">
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign out
                    </LogoutButton>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center space-x-2">
              <Link href="/auth/login">
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link href="/auth/signup">
                <Button size="sm">Sign up</Button>
              </Link>
            </div>
          )}

          {/* Mobile Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild className="md:hidden">
              <Button variant="ghost" size="sm">
                <Menu className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end">
              <DropdownMenuItem asChild>
                <Link href="/search" className="flex items-center">
                  <Search className="mr-2 h-4 w-4" />
                  Search
                </Link>
              </DropdownMenuItem>
              {user && (
                <>
                  <DropdownMenuItem asChild>
                    <Link href="/wishlist" className="flex items-center">
                      <Heart className="mr-2 h-4 w-4" />
                      Wishlist
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/saved-searches" className="flex items-center">
                      <Bookmark className="mr-2 h-4 w-4" />
                      Saved Searches
                    </Link>
                  </DropdownMenuItem>
                  {/* Currently Seen Link */}
                  <DropdownMenuItem asChild>
                    <Link href="/currently-seen" className="flex items-center">
                      <Eye className="mr-2 h-4 w-4" />
                      Currently Seen
                    </Link>
                  </DropdownMenuItem>
                  {/* Predict Link */}
                  <DropdownMenuItem asChild>
                    <Link href="/predict" className="flex items-center">
                      <Search className="mr-2 h-4 w-4" />
                      Predict
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/host" className="flex items-center">
                      <Building className="mr-2 h-4 w-4" />
                      Become a Host
                    </Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
      </div>
    </header>
  )
}
