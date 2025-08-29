"use client";
import { PropertyFormData, useRecCreateProperty } from "@/lib/hooks/use-predict";
import { useState } from "react";

interface Property {
  title: string;
  description: string;
  property_type: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  guests: number;
  amenities: string[];
}

interface Recommendation {
  properties: Property[];
}

export default function RecommendPage() {
  const [recommendations, setRecommendations] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ReccreateProperty = useRecCreateProperty();

  const getRecommendations = async () => {
    setLoading(true);
    setError(null);

    const payload = {
      wishlist: [
        {
          title: "Group Lal Jyoti Apartments",
          description:
            "2 BHK Apartment for sale in Delhi. This property is in Rohini...",
          property_type: "Apartments",
          address: "Mumbai",
          Location: "Mumbai",
          city: "Mumbai",
          state: "Mumbai",
          country: "India",
          postal_code: "560100",
          price_per_night: 1100,
          bedrooms: 4,
          bathrooms: 4,
          max_guests: 8,
          amenities: ["Pool", "WiFi", "Parking", "Balcony"],
          total_area: 2590,
        },
      ],
    };

    try {
      const res = await fetch("https://hiranmoy75-mymlmodel.hf.space/recommend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Failed to fetch recommendations");
      }

      const data: Recommendation = await res.json();

      setRecommendations(data);
      ReccreateProperty.mutate(data);
    } catch (err: any) {
      console.error("Error fetching recommendations:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 min-h-screen bg-gray-50 text-gray-800">
      <h1 className="text-4xl font-extrabold text-center mb-8 text-blue-800">
        Real Estate Recommendations
      </h1>

      <div className="flex justify-center mb-8">
        <button
          onClick={getRecommendations}
          className="px-6 py-3 bg-blue-600 text-white rounded-full font-semibold shadow-lg hover:bg-blue-700 transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={loading}
        >
          {loading ? "Loading..." : "Get Recommendations"}
        </button>
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-100 text-red-700 rounded-md shadow-sm text-center">
          Error: {error}
        </div>
      )}

      {recommendations && recommendations.properties?.length > 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendations.properties.map((prop, idx) => (
            <div
              key={idx}
              className="p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300"
            >
              <h2 className="text-xl font-bold text-gray-900">{prop.title}</h2>
              <p className="text-gray-600 text-sm mt-1">{prop.address}, {prop.city}</p>
              <p className="text-gray-500 text-xs">{prop.state}, {prop.country} - {prop.postal_code}</p>

              <p className="mt-3 text-gray-700 text-sm line-clamp-3">{prop.description}</p>

              <div className="mt-3 text-sm">
                <p><span className="font-semibold">Type:</span> {prop.property_type}</p>
                <p><span className="font-semibold">Price:</span> ₹{prop.price?.toLocaleString()}</p>
                <p><span className="font-semibold">Bedrooms:</span> {prop.bedrooms}, <span className="font-semibold">Bathrooms:</span> {prop.bathrooms}</p>
                <p><span className="font-semibold">Guests:</span> {prop.guests}</p>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {prop.amenities?.map((amenity, aIdx) => (
                  <span
                    key={aIdx}
                    className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs"
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
