import { Card, CardContent } from "@/components/ui/card"
import { Building, Home, TreePine, Waves, Mountain, Castle } from "lucide-react"
import Link from "next/link"

const categories = [
  {
    name: "Apartments",
    icon: Building,
    count: "1,200+ properties",
    image: "/modern-apartment-building.png",
  },
  {
    name: "Houses",
    icon: Home,
    count: "800+ properties",
    image: "/suburban-house.png",
  },
  {
    name: "Cabins",
    icon: TreePine,
    count: "450+ properties",
    image: "/wooden-cabin-forest.png",
  },
  {
    name: "Beachfront",
    icon: Waves,
    count: "320+ properties",
    image: "/beachfront-property.png",
  },
  {
    name: "Mountain",
    icon: Mountain,
    count: "280+ properties",
    image: "/cozy-mountain-lodge.png",
  },
  {
    name: "Unique",
    icon: Castle,
    count: "150+ properties",
    image: "/unique-architecture-property.png",
  },
]

export function CategorySection() {
  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">Browse by Category</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Find the perfect type of accommodation for your next trip
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category) => {
            const IconComponent = category.icon
            return (
              <Link key={category.name} href={`/search?category=${category.name.toLowerCase()}`}>
                <Card className="group hover:shadow-md transition-shadow duration-300 cursor-pointer">
                  <div className="relative overflow-hidden rounded-t-lg">
                    <img
                      src={category.image || "/placeholder.svg"}
                      alt={category.name}
                      className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <CardContent className="p-4 text-center">
                    <IconComponent className="h-6 w-6 mx-auto mb-2 text-blue-600" />
                    <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-sm text-gray-500">{category.count}</p>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
