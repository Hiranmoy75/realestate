import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { MessageCircle } from "lucide-react"

interface ConversationsListProps {
  userId: string
  activeConversation?: string
}

export async function ConversationsList({ userId, activeConversation }: ConversationsListProps) {
  const supabase = await createClient()

  // Get conversations for this user
  const { data: conversations } = await supabase
    .from("messages")
    .select(`
      booking_id,
      bookings!messages_booking_id_fkey (
        id,
        properties (
          title,
          property_images (
            image_url,
            is_primary
          )
        ),
        users!bookings_guest_id_fkey (
          id,
          first_name,
          last_name,
          avatar_url
        )
      ),
      created_at,
      content,
      is_read,
      sender_id,
      receiver_id
    `)
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    .order("created_at", { ascending: false })

  // Group by booking_id and get latest message for each conversation
  const conversationMap = new Map()
  conversations?.forEach((message) => {
    const bookingId = message.booking_id
    if (
      !conversationMap.has(bookingId) ||
      new Date(message.created_at) > new Date(conversationMap.get(bookingId).created_at)
    ) {
      conversationMap.set(bookingId, message)
    }
  })

  const latestConversations = Array.from(conversationMap.values())

  console.log("[v0] Conversations found:", latestConversations.length)

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)

    if (diffInHours < 24) {
      return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    } else if (diffInHours < 168) {
      // 7 days
      return date.toLocaleDateString("en-US", { weekday: "short" })
    } else {
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
    }
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center">
          <MessageCircle className="h-5 w-5 mr-2" />
          Messages
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="space-y-1">
          {latestConversations.length > 0 ? (
            latestConversations.map((conversation) => {
              const booking = conversation.bookings
              const guest = booking?.users
              const property = booking?.properties
              const primaryImage = property?.property_images?.find((img) => img.is_primary)?.image_url

              return (
                <Link
                  key={conversation.booking_id}
                  href={`/inbox?conversation=${conversation.booking_id}`}
                  className={`block p-4 hover:bg-gray-50 border-b transition-colors ${
                    activeConversation === conversation.booking_id ? "bg-blue-50" : ""
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage
                        src={guest?.avatar_url || "/placeholder.svg"}
                        alt={`${guest?.first_name} ${guest?.last_name}`}
                      />
                      <AvatarFallback>{guest?.first_name?.charAt(0) || "U"}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium text-sm truncate">
                          {`${guest?.first_name || ""} ${guest?.last_name || ""}`.trim() || "Guest"}
                        </p>
                        <span className="text-xs text-gray-500">{formatDate(conversation.created_at)}</span>
                      </div>
                      <p className="text-xs text-gray-600 mb-1 truncate">{property?.title || "Property"}</p>
                      <p className="text-sm text-gray-700 truncate">{conversation.content}</p>
                      {!conversation.is_read && conversation.receiver_id === userId && (
                        <Badge variant="default" className="mt-1 text-xs">
                          New
                        </Badge>
                      )}
                    </div>
                  </div>
                </Link>
              )
            })
          ) : (
            <div className="p-8 text-center">
              <MessageCircle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500">No messages yet</p>
              <p className="text-sm text-gray-400">Messages will appear here when guests contact you</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
