export interface ViewedProperty {
  id: string
  title: string
  price: number
  location: string
  image_url?: string
  viewedAt: string
  property_type: string
}

export const VIEWED_PROPERTIES_KEY = "viewed_properties"

export function addViewedProperty(property: Omit<ViewedProperty, "viewedAt">) {
  if (typeof window === "undefined") return

  const existingViewed = getViewedProperties()
  const newProperty: ViewedProperty = {
    ...property,
    viewedAt: new Date().toISOString(),
  }

  // Remove if already exists and add to beginning
  const filtered = existingViewed.filter((p) => p.id !== property.id)
  const updated = [newProperty, ...filtered].slice(0, 20) // Keep only last 20

  localStorage.setItem(VIEWED_PROPERTIES_KEY, JSON.stringify(updated))
}

export function getViewedProperties(): ViewedProperty[] {
  if (typeof window === "undefined") return []

  try {
    const stored = localStorage.getItem(VIEWED_PROPERTIES_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

export function clearViewedProperties() {
  if (typeof window === "undefined") return
  localStorage.removeItem(VIEWED_PROPERTIES_KEY)
}
