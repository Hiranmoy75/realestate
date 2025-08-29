"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Bookmark, Search, Bell, Trash2, Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface SavedSearch {
  id: string
  name: string
  location: string
  minPrice?: number
  maxPrice?: number
  propertyType?: string
  bedrooms?: number
  guests?: number
  notifications: boolean
  createdAt: Date
}

export function SavedSearches() {
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([
    {
      id: "1",
      name: "Beach Houses in Miami",
      location: "Miami, FL",
      minPrice: 200,
      maxPrice: 500,
      propertyType: "house",
      bedrooms: 3,
      notifications: true,
      createdAt: new Date("2024-01-15"),
    },
    {
      id: "2",
      name: "Downtown Apartments",
      location: "New York, NY",
      maxPrice: 300,
      propertyType: "apartment",
      bedrooms: 2,
      notifications: false,
      createdAt: new Date("2024-01-10"),
    },
  ])
  const [isCreating, setIsCreating] = useState(false)
  const [newSearchName, setNewSearchName] = useState("")
  const { toast } = useToast()

  const handleDeleteSearch = (searchId: string) => {
    setSavedSearches((prev) => prev.filter((search) => search.id !== searchId))
    toast({
      title: "Search deleted",
      description: "Saved search has been removed",
    })
  }

  const handleToggleNotifications = (searchId: string) => {
    setSavedSearches((prev) =>
      prev.map((search) => (search.id === searchId ? { ...search, notifications: !search.notifications } : search)),
    )
    toast({
      title: "Notifications updated",
      description: "Search notification preferences saved",
    })
  }

  const handleCreateSearch = () => {
    if (!newSearchName.trim()) return

    const newSearch: SavedSearch = {
      id: Date.now().toString(),
      name: newSearchName,
      location: "Any Location",
      notifications: true,
      createdAt: new Date(),
    }

    setSavedSearches((prev) => [newSearch, ...prev])
    setNewSearchName("")
    setIsCreating(false)
    toast({
      title: "Search saved",
      description: "Your search has been saved successfully",
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Saved Searches</h2>
        <Button onClick={() => setIsCreating(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Save Current Search
        </Button>
      </div>

      {isCreating && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-4 rounded-lg border border-gray-200"
        >
          <div className="space-y-4">
            <div>
              <Label htmlFor="searchName">Search Name</Label>
              <Input
                id="searchName"
                value={newSearchName}
                onChange={(e) => setNewSearchName(e.target.value)}
                placeholder="e.g., Beach Houses in Miami"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleCreateSearch}>Save Search</Button>
              <Button variant="outline" onClick={() => setIsCreating(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid gap-4">
        {savedSearches.map((search) => (
          <motion.div key={search.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Bookmark className="h-5 w-5 text-primary" />
                    {search.name}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleNotifications(search.id)}
                      className={search.notifications ? "text-primary" : "text-gray-400"}
                    >
                      <Bell className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteSearch(search.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Search className="h-4 w-4" />
                    {search.location}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {search.minPrice && search.maxPrice && (
                      <Badge variant="secondary">
                        ${search.minPrice} - ${search.maxPrice}/night
                      </Badge>
                    )}
                    {search.propertyType && <Badge variant="secondary">{search.propertyType}</Badge>}
                    {search.bedrooms && <Badge variant="secondary">{search.bedrooms} bedrooms</Badge>}
                    {search.notifications && (
                      <Badge variant="outline" className="text-primary border-primary">
                        Notifications On
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Saved {search.createdAt.toLocaleDateString()}</span>
                    <Button variant="outline" size="sm">
                      Run Search
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {savedSearches.length === 0 && (
        <div className="text-center py-12">
          <Bookmark className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No saved searches yet. Save your first search to get started!</p>
        </div>
      )}
    </div>
  )
}
