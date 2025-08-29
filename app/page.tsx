import { MainLayout } from "@/components/layout/main-layout"
import { HeroSection } from "@/components/home/hero-section"
import { FeaturedProperties } from "@/components/home/featured-properties"
import { RecommendedProperties } from "@/components/home/recommended-properties"
import { SearchSection } from "@/components/home/search-section"
import { CategorySection } from "@/components/home/category-section"
import { TestimonialsSection } from "@/components/home/testimonials-section"

export default function HomePage() {
  return (
    <MainLayout>
      <HeroSection />
      <SearchSection />
      <RecommendedProperties />
      <FeaturedProperties />
      <CategorySection />
      <TestimonialsSection />
    </MainLayout>
  )
}
