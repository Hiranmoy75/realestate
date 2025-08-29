import { MainLayout } from "@/components/layout/main-layout"
import { getUser } from "@/lib/auth"
import { ConversationsList } from "@/components/messaging/conversations-list"
import { MessageThread } from "@/components/messaging/message-thread"
import { redirect } from "next/navigation"

interface InboxPageProps {
  searchParams: { conversation?: string }
}

export default async function InboxPage({ searchParams }: InboxPageProps) {
  const user = await getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[600px]">
          <div className="lg:col-span-1">
            <ConversationsList userId={user.id} activeConversation={searchParams.conversation} />
          </div>
          <div className="lg:col-span-2">
            {searchParams.conversation ? (
              <MessageThread conversationId={searchParams.conversation} userId={user.id} />
            ) : (
              <div className="flex items-center justify-center h-full bg-gray-50 rounded-lg">
                <p className="text-gray-500">Select a conversation to start messaging</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
