import { MainLayout } from "@/components/layout/main-layout"
import { SavedSearches } from "@/components/search/saved-searches"

export default function SavedSearchesPage() {
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <SavedSearches />
      </div>
    </MainLayout>
  )
}
