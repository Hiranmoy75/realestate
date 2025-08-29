"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Share2, Facebook, Twitter, Linkedin, Link, Check } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface SocialShareProps {
  property: {
    id: string
    title: string
    location: string
    price: number
    image_url?: string
  }
}

export function SocialShare({ property }: SocialShareProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()

  const propertyUrl = `${window.location.origin}/property/${property.id}`
  const shareText = `Check out this amazing property: ${property.title} in ${property.location} for $${property.price}/night`

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(propertyUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      toast({
        title: "Link copied!",
        description: "Property link copied to clipboard",
      })
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Could not copy link to clipboard",
        variant: "destructive",
      })
    }
  }

  const shareOnFacebook = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(propertyUrl)}`
    window.open(url, "_blank", "width=600,height=400")
  }

  const shareOnTwitter = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(propertyUrl)}`
    window.open(url, "_blank", "width=600,height=400")
  }

  const shareOnLinkedIn = () => {
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(propertyUrl)}`
    window.open(url, "_blank", "width=600,height=400")
  }

  return (
    <div className="relative">
      <Button variant="outline" size="sm" onClick={() => setIsOpen(!isOpen)} className="flex items-center gap-2">
        <Share2 className="h-4 w-4" />
        Share
      </Button>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-full mt-2 right-0 z-50"
        >
          <Card className="w-64 shadow-lg">
            <CardContent className="p-4">
              <h3 className="font-medium mb-3">Share this property</h3>
              <div className="space-y-2">
                <Button variant="ghost" size="sm" className="w-full justify-start" onClick={shareOnFacebook}>
                  <Facebook className="h-4 w-4 mr-2 text-blue-600" />
                  Facebook
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" onClick={shareOnTwitter}>
                  <Twitter className="h-4 w-4 mr-2 text-blue-400" />
                  Twitter
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" onClick={shareOnLinkedIn}>
                  <Linkedin className="h-4 w-4 mr-2 text-blue-700" />
                  LinkedIn
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start" onClick={handleCopyLink}>
                  {copied ? <Check className="h-4 w-4 mr-2 text-green-600" /> : <Link className="h-4 w-4 mr-2" />}
                  {copied ? "Copied!" : "Copy Link"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {isOpen && <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />}
    </div>
  )
}
