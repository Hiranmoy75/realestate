"use server"

import { createClient } from "@/lib/supabase/server"
import { getUser } from "@/lib/auth"
import { revalidatePath } from "next/cache"

export async function sendMessage(bookingId: string, content: string) {
  const user = await getUser()
  if (!user) {
    throw new Error("User not authenticated")
  }

  const supabase = await createClient()

  // Get booking details to determine receiver
  const { data: booking } = await supabase
    .from("bookings")
    .select(`
      guest_id,
      properties (
        host_id
      )
    `)
    .eq("id", bookingId)
    .single()

  if (!booking) {
    throw new Error("Booking not found")
  }

  // Determine receiver (if sender is guest, receiver is host, and vice versa)
  const receiverId = user.id === booking.guest_id ? booking.properties.host_id : booking.guest_id

  const { error } = await supabase.from("messages").insert({
    booking_id: bookingId,
    sender_id: user.id,
    receiver_id: receiverId,
    content: content.trim(),
  })

  if (error) {
    throw new Error("Failed to send message")
  }

  revalidatePath("/inbox")
}

export async function markMessageAsRead(messageId: string) {
  const user = await getUser()
  if (!user) {
    throw new Error("User not authenticated")
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from("messages")
    .update({ is_read: true })
    .eq("id", messageId)
    .eq("receiver_id", user.id)

  if (error) {
    throw new Error("Failed to mark message as read")
  }

  revalidatePath("/inbox")
}
