import { type NextRequest, NextResponse } from "next/server"

const imageCache = new Map<string, { data: any; timestamp: number }>()
const CACHE_DURATION = 30 * 60 * 1000 // 30 minutes

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("query") || "luxury real estate"
    const perPage = Number.parseInt(searchParams.get("per_page") || "10")
    const page = Number.parseInt(searchParams.get("page") || "1")

    const cacheKey = `${query}-${perPage}-${page}`
    const cached = imageCache.get(cacheKey)

    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return NextResponse.json(cached.data)
    }

    const apiKey = "V4VLeOfIYuK8Y2N9E5DAtljwN7LVdUCqzb5UfphrLxPKVr9cUUH7yK0d"

    const response = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=${perPage}&page=${page}&orientation=landscape`,
      {
        headers: {
          Authorization: apiKey,
        },
      },
    )

    if (!response.ok) {
      if (response.status === 429) {
        console.log("Pexels API rate limit exceeded, returning fallback images")
        const fallbackImages = generateFallbackImages(query, perPage)
        return NextResponse.json({ images: fallbackImages })
      }
      throw new Error(`Pexels API error: ${response.status}`)
    }

    const contentType = response.headers.get("content-type")
    if (!contentType || !contentType.includes("application/json")) {
      console.log("Pexels API returned non-JSON response, using fallback images")
      const fallbackImages = generateFallbackImages(query, perPage)
      return NextResponse.json({ images: fallbackImages })
    }

    const data = await response.json()

    const images =
      data.photos?.map((photo: any) => ({
        id: photo.id,
        url: photo.url,
        photographer: photo.photographer,
        src: photo.src,
      })) || []

    const result = { images }
    imageCache.set(cacheKey, { data: result, timestamp: Date.now() })

    return NextResponse.json(result)
  } catch (error) {
    console.error("Error fetching Pexels images:", error)
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("query") || "luxury real estate"
    const perPage = Number.parseInt(searchParams.get("per_page") || "10")
    const fallbackImages = generateFallbackImages(query, perPage)
    return NextResponse.json({ images: fallbackImages })
  }
}

function generateFallbackImages(query: string, count: number) {
  const fallbackImages = []
  for (let i = 0; i < count; i++) {
    fallbackImages.push({
      id: `fallback-${i}`,
      url: `/placeholder.svg?height=400&width=600&query=${encodeURIComponent(query)}`,
      photographer: "Placeholder",
      src: {
        original: `/placeholder.svg?height=400&width=600&query=${encodeURIComponent(query)}`,
        large2x: `/placeholder.svg?height=400&width=600&query=${encodeURIComponent(query)}`,
        large: `/placeholder.svg?height=400&width=600&query=${encodeURIComponent(query)}`,
        medium: `/placeholder.svg?height=300&width=450&query=${encodeURIComponent(query)}`,
        small: `/placeholder.svg?height=200&width=300&query=${encodeURIComponent(query)}`,
        portrait: `/placeholder.svg?height=600&width=400&query=${encodeURIComponent(query)}`,
        landscape: `/placeholder.svg?height=400&width=600&query=${encodeURIComponent(query)}`,
        tiny: `/placeholder.svg?height=100&width=150&query=${encodeURIComponent(query)}`,
      },
    })
  }
  return fallbackImages
}
