// Converts raw DB JSON into payload format
export function convertToWishlist(data: any[]) {
  return {
    wishlist: data.map((item) => {
      const property = item.properties;
      return {
        title: property.title,
        description: `${property.title}. This property is in ${property.city}, ${property.state}...`,
        property_type: property.property_type,
        address: property.address,
        Location: property.city,
        city: property.city,
        state: property.state,
        country: property.country,
        postal_code: property.postal_code || "000000",
        price_per_night: property.price_per_night,
        bedrooms: property.bedrooms || 0,
        bathrooms: property.bathrooms || 0,
        max_guests: property.max_guests || 1,
        amenities: property.amenities || [],
        total_area: 7000,
      };
    }),
  };
}
