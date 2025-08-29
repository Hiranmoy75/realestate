import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Wifi, Car, Utensils, Waves, Dumbbell, Snowflake, Tv, Briefcase } from "lucide-react"

interface PropertyAmenitiesProps {
  amenities: string[]
}

const amenityIcons: Record<string, any> = {
  WiFi: Wifi,
  Kitchen: Utensils,
  Parking: Car,
  Pool: Waves,
  Gym: Dumbbell,
  "Air Conditioning": Snowflake,
  TV: Tv,
  Workspace: Briefcase,
}

export function PropertyAmenities({ amenities }: PropertyAmenitiesProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>What this place offers</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {amenities.map((amenity) => {
            const IconComponent = amenityIcons[amenity] || Wifi
            return (
              <div key={amenity} className="flex items-center space-x-3">
                <IconComponent className="h-5 w-5 text-gray-600" />
                <span className="text-gray-700">{amenity}</span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
