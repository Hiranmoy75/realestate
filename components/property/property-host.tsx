import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Shield, Clock, MessageCircle } from "lucide-react"
import Link from "next/link"

interface PropertyHostProps {
  host: any
  propertyId: string
}

export function PropertyHost({ host, propertyId }: PropertyHostProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={host.avatar || "/placeholder.svg"} alt={host.name} />
            <AvatarFallback>{host.name.charAt(0)}</AvatarFallback>
          </Avatar>

          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="text-xl font-semibold">{host.name}</h3>
              {host.verified && (
                <Badge variant="secondary" className="flex items-center">
                  <Shield className="h-3 w-3 mr-1" />
                  Verified
                </Badge>
              )}
            </div>

            <div className="space-y-1 text-sm text-gray-600 mb-4">
              <p>Joined in {host.joinedDate}</p>
              <div className="flex items-center">
                <MessageCircle className="h-4 w-4 mr-1" />
                {host.responseRate}% response rate
              </div>
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                Responds {host.responseTime}
              </div>
            </div>

            <Link href={`/booking/${propertyId}`}>
              <Button variant="outline" className="w-full bg-transparent">
                Contact Host
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
