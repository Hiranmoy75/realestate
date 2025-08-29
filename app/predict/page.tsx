"use client"

import type React from "react"

import { useState } from "react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ClientLayout } from "@/components/layout/client-layout"

export default function PredictPage() {
  const [formData, setFormData] = useState({
    location: "",
    bedrooms: "1",
    builtUpArea: "",
    balconies: "0",
    ageType: "New",
    furnishingType: "Unfurnished",
    amenityType: "Low",
    floorType: "Low",
  })

  const [prediction, setPrediction] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate prediction API call
    setTimeout(() => {
      const basePrice = 50000
      const locationMultiplier = formData.location.toLowerCase().includes("mumbai")
        ? 2.5
        : formData.location.toLowerCase().includes("delhi")
          ? 2.2
          : formData.location.toLowerCase().includes("bangalore")
            ? 2.0
            : 1.5

      const bedroomMultiplier = Number.parseInt(formData.bedrooms) * 0.3 + 1
      const areaMultiplier = Number.parseInt(formData.builtUpArea) / 1000 || 1
      const furnishingMultiplier =
        formData.furnishingType === "Luxury"
          ? 1.8
          : formData.furnishingType === "Full"
            ? 1.5
            : formData.furnishingType === "Semi-Furnished"
              ? 1.2
              : 1

      const predictedPrice = Math.round(
        basePrice * locationMultiplier * bedroomMultiplier * areaMultiplier * furnishingMultiplier,
      )
      setPrediction(`₹${predictedPrice.toLocaleString()}`)
      setIsLoading(false)
    }, 2000)
  }

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  }

  return (
    <ClientLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="max-w-4xl mx-auto">
          <motion.div variants={itemVariants} className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent mb-4">
              Property Price Prediction
            </h1>
            <p className="text-gray-300 text-lg">Get accurate property price predictions using advanced algorithms</p>
          </motion.div>

          <motion.div variants={itemVariants} className="relative">
            {/* Animated background gradient */}
            <div className="absolute inset-0 bg-gradient-to-r from-pink-500/20 via-purple-500/20 to-indigo-500/20 rounded-3xl blur-xl animate-pulse" />

            <div className="relative bg-slate-800/50 backdrop-blur-xl border border-purple-500/30 rounded-3xl p-8 shadow-2xl">
              <motion.h2
                variants={itemVariants}
                className="text-2xl font-bold text-center mb-8 bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent"
              >
                Query Form
              </motion.h2>

              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Location */}
                  <motion.div variants={itemVariants} className="space-y-3">
                    <Label className="text-white text-lg font-medium">Select Location:</Label>
                    <Input
                      type="text"
                      placeholder="Type Location..."
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="bg-slate-700/50 border-purple-500/30 text-white placeholder:text-gray-400 focus:border-purple-400 transition-colors"
                      required
                    />
                  </motion.div>

                  {/* Bedroom Number */}
                  <motion.div variants={itemVariants} className="space-y-3">
                    <Label className="text-white text-lg font-medium">Select Bedroom Number:</Label>
                    <RadioGroup
                      value={formData.bedrooms}
                      onValueChange={(value) => setFormData({ ...formData, bedrooms: value })}
                      className="flex flex-wrap gap-4"
                    >
                      {[1, 2, 3, 4, 5, 6].map((num) => (
                        <div key={num} className="flex items-center space-x-2">
                          <RadioGroupItem
                            value={num.toString()}
                            id={`bedroom-${num}`}
                            className="border-purple-400 text-purple-400"
                          />
                          <Label htmlFor={`bedroom-${num}`} className="text-white cursor-pointer">
                            {num}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </motion.div>

                  {/* Built-up Area */}
                  <motion.div variants={itemVariants} className="space-y-3">
                    <Label className="text-white text-lg font-medium">Select Built-up Area (Sq.ft.):</Label>
                    <Input
                      type="number"
                      placeholder="Enter Buildup Area..."
                      value={formData.builtUpArea}
                      onChange={(e) => setFormData({ ...formData, builtUpArea: e.target.value })}
                      className="bg-slate-700/50 border-purple-500/30 text-white placeholder:text-gray-400 focus:border-purple-400 transition-colors"
                      required
                    />
                  </motion.div>

                  {/* Balcony Number */}
                  <motion.div variants={itemVariants} className="space-y-3">
                    <Label className="text-white text-lg font-medium">Select Balcony Number:</Label>
                    <RadioGroup
                      value={formData.balconies}
                      onValueChange={(value) => setFormData({ ...formData, balconies: value })}
                      className="flex flex-wrap gap-4"
                    >
                      {[0, 1, 2, 3, 4].map((num) => (
                        <div key={num} className="flex items-center space-x-2">
                          <RadioGroupItem
                            value={num.toString()}
                            id={`balcony-${num}`}
                            className="border-purple-400 text-purple-400"
                          />
                          <Label htmlFor={`balcony-${num}`} className="text-white cursor-pointer">
                            {num}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </motion.div>
                </div>

                {/* Age Type */}
                <motion.div variants={itemVariants} className="space-y-3">
                  <Label className="text-white text-lg font-medium">Select Age Type:</Label>
                  <RadioGroup
                    value={formData.ageType}
                    onValueChange={(value) => setFormData({ ...formData, ageType: value })}
                    className="flex flex-wrap gap-6"
                  >
                    {["New", "Relatively New", "Moderately Old", "Old"].map((age) => (
                      <div key={age} className="flex items-center space-x-2">
                        <RadioGroupItem value={age} id={`age-${age}`} className="border-purple-400 text-purple-400" />
                        <Label htmlFor={`age-${age}`} className="text-white cursor-pointer">
                          {age}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </motion.div>

                {/* Furnishing Type */}
                <motion.div variants={itemVariants} className="space-y-3">
                  <Label className="text-white text-lg font-medium">Select Furnishing Type:</Label>
                  <RadioGroup
                    value={formData.furnishingType}
                    onValueChange={(value) => setFormData({ ...formData, furnishingType: value })}
                    className="flex flex-wrap gap-6"
                  >
                    {["Unfurnished", "Semi-Furnished", "Luxury", "Full"].map((type) => (
                      <div key={type} className="flex items-center space-x-2">
                        <RadioGroupItem
                          value={type}
                          id={`furnishing-${type}`}
                          className="border-purple-400 text-purple-400"
                        />
                        <Label htmlFor={`furnishing-${type}`} className="text-white cursor-pointer">
                          {type}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Amenity Type */}
                  <motion.div variants={itemVariants} className="space-y-3">
                    <Label className="text-white text-lg font-medium">Select Amenity Type:</Label>
                    <RadioGroup
                      value={formData.amenityType}
                      onValueChange={(value) => setFormData({ ...formData, amenityType: value })}
                      className="flex flex-wrap gap-4"
                    >
                      {["Low", "Medium", "High"].map((type) => (
                        <div key={type} className="flex items-center space-x-2">
                          <RadioGroupItem
                            value={type}
                            id={`amenity-${type}`}
                            className="border-purple-400 text-purple-400"
                          />
                          <Label htmlFor={`amenity-${type}`} className="text-white cursor-pointer">
                            {type}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </motion.div>

                  {/* Floor Type */}
                  <motion.div variants={itemVariants} className="space-y-3">
                    <Label className="text-white text-lg font-medium">Select Floor Type:</Label>
                    <RadioGroup
                      value={formData.floorType}
                      onValueChange={(value) => setFormData({ ...formData, floorType: value })}
                      className="flex flex-wrap gap-4"
                    >
                      {["Low", "Middle", "High"].map((type) => (
                        <div key={type} className="flex items-center space-x-2">
                          <RadioGroupItem
                            value={type}
                            id={`floor-${type}`}
                            className="border-purple-400 text-purple-400"
                          />
                          <Label htmlFor={`floor-${type}`} className="text-white cursor-pointer">
                            {type}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </motion.div>
                </div>

                {/* Submit Button */}
                <motion.div variants={itemVariants} className="pt-6">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold py-4 text-lg rounded-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center space-x-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Predicting...</span>
                      </div>
                    ) : (
                      "Get Prediction"
                    )}
                  </Button>
                </motion.div>

                {/* Prediction Result */}
                {prediction && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mt-8 p-6 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-xl text-center"
                  >
                    <h3 className="text-xl font-semibold text-white mb-2">Predicted Price</h3>
                    <p className="text-3xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
                      {prediction}
                    </p>
                  </motion.div>
                )}
              </form>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </ClientLayout>
  )
}
