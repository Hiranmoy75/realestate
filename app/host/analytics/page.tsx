import { MainLayout } from "@/components/layout/main-layout"
import { PropertyAnalytics } from "@/components/host/property-analytics"

export default function PropertyAnalyticsPage() {
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <PropertyAnalytics />
      </div>
    </MainLayout>
  )
}
