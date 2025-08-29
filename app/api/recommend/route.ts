// app/api/recommend/route.ts
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { wishlist } = body

    if (!wishlist || !Array.isArray(wishlist)) {
      return NextResponse.json(
        { error: "Invalid wishlist format" },
        { status: 400 }
      )
    }

    // Call your FastAPI backend (make sure it's running on this URL)
    const fastApiRes = await fetch("http://localhost:8000/recommend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wishlist }),
    })

    if (!fastApiRes.ok) {
      return NextResponse.json(
        { error: "FastAPI request failed" },
        { status: 500 }
      )
    }

    const data = await fastApiRes.json()

    return NextResponse.json({ recommendations: data })
  } catch (error: any) {
    console.error("API Error:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}
