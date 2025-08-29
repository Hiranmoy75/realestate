"use client"

import { Suspense, useState } from "react"
import { useSearchParams } from "next/navigation"
import { ClientLayout } from "@/components/layout/client-layout"
import { SearchFilters } from "@/components/search/search-filters"
import { SearchResults } from "@/components/search/search-results"
import { SearchHeader } from "@/components/search/search-header"

function SearchPageContent() {
  const searchParams = useSearchParams()
  const [filters, setFilters] = useState({
    location: searchParams.get("location") || "",
    checkin: searchParams.get("checkin") || "",
    checkout: searchParams.get("checkout") || "",
    guests: searchParams.get("guests") || "",
    minPrice: "",
    maxPrice: "",
    propertyType: "",
    amenities: [] as string[],
  })

  return (
    <ClientLayout showFooter={false}>
      <div className="bg-gray-50 min-h-screen">
        <SearchHeader />
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="lg:w-1/4">
              <SearchFilters filters={filters} onFiltersChange={setFilters} />
            </div>
            <div className="lg:w-3/4">
              <SearchResults filters={filters} />
            </div>
          </div>
        </div>
      </div>
    </ClientLayout>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SearchPageContent />
    </Suspense>
  )
}
