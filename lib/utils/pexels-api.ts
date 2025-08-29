import { createClient } from "pexels"

const client = createClient("V4VLeOfIYuK8Y2N9E5DAtljwN7LVdUCqzb5UfphrLxPKVr9cUUH7yK0d")

export interface PexelsImage {
  id: number
  url: string
  photographer: string
  src: {
    original: string
    large2x: string
    large: string
    medium: string
    small: string
    portrait: string
    landscape: string
    tiny: string
  }
}

export async function fetchPexelsImages(query: string, perPage = 10, page = 1): Promise<PexelsImage[]> {
  try {
    const response = await fetch(`/api/pexels?query=${encodeURIComponent(query)}&per_page=${perPage}&page=${page}`)

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return data.images || []
  } catch (error) {
    console.error("Error fetching Pexels images:", error)
    return []
  }
}

export function getPropertyImageKeyword(propertyType: string, location?: string): string {
  const keywords = {
    apartment: "modern apartment interior",
    house: "beautiful house exterior",
    condo: "luxury condo interior",
    villa: "luxury villa exterior",
    studio: "modern studio apartment",
  }

  const baseKeyword = keywords[propertyType as keyof typeof keywords] || "luxury real estate"

  if (location) {
    return `${baseKeyword} ${location}`
  }

  return baseKeyword
}

export async function getPropertyImage(propertyType: string, location?: string): Promise<string> {
  const keyword = getPropertyImageKeyword(propertyType, location)
  const images = await fetchPexelsImages(keyword, 1)

  if (images.length > 0) {
    return images[0].src.large
  }

  // Fallback to placeholder if Pexels fails
  return `/placeholder.svg?height=400&width=600&query=${encodeURIComponent(keyword)}`
}
