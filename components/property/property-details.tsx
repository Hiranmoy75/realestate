import { Badge } from "@/components/ui/badge"
import { MapPin, Users, Bed, Bath } from "lucide-react"

interface PropertyDetailsProps {
  property: any
}

export function PropertyDetails({ property }: PropertyDetailsProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary">{property.type}</Badge>
            <div className="flex items-center text-gray-600">
              <MapPin className="h-4 w-4 mr-1" />
              {property.location}
            </div>
          </div>

          <div className="flex items-center gap-6 text-gray-600">
            <div className="flex items-center">
              <Users className="h-4 w-4 mr-1" />
              {property.guests} guests
            </div>
            <div className="flex items-center">
              <Bed className="h-4 w-4 mr-1" />
              {property.bedrooms} bedrooms
            </div>
            <div className="flex items-center">
              <Bath className="h-4 w-4 mr-1" />
              {property.bathrooms} bathrooms
            </div>
          </div>
        </div>
      </div>

      <div className="border-t pt-6">
        <h2 className="text-xl font-semibold mb-4">About this place</h2>
        <p className="text-gray-700 leading-relaxed">{property.description}</p>
      </div>

      <div className="border-t pt-6">
        <h2 className="text-xl font-semibold mb-4">House rules</h2>
        <ul className="space-y-2">
          {property.rules.map((rule: string, index: number) => (
            <li key={index} className="text-gray-700">
              • {rule}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
