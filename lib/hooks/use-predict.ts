import { useMutation,useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client"

export interface PredictInput {
  total_area: number;
  bhk: number;
  baths: number;
  balcony: boolean;
  location: string;
}

export interface PredictOut {
  price_inr: number;
  price_readable: string;
}

export interface PropertyFormData {
    title: string
    description: string
    property_type: string
    address: string
    city: string
    state: string
    country: string
    postal_code: string
    price: number
    bedrooms: number
    bathrooms: number
    guests: number
    amenities: string[]
}


export const usePredict = () => {
  return useMutation<PredictOut, Error, PredictInput>({
    mutationFn: async (payload: PredictInput) => {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(err || "Prediction failed");
      }
      return res.json();
    },
  });
};




export const useRecCreateProperty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (formData: { properties: PropertyFormData[] }) => {
      const supabase = createClient();

      // ✅ 1. Check authentication
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) throw new Error("Authentication required");

      const titles = formData.properties.map((p) => p.title);
      
      // ✅ 2. Fetch existing titles
      const { data: existingTitles, error: existingError } = await supabase
        .from("properties")
        .select("title")
        .in("title", titles);

      if (existingError) throw existingError;

      const existingSet = new Set(existingTitles?.map((e) => e.title));

      // ✅ 3. Filter non-duplicates
      const newProperties = formData.properties.filter(
        (p) => !existingSet.has(p.title)
      );

      if (newProperties.length === 0) {
        return [];
      }

      const insertedProperties: any[] = [];

      // ✅ 4. Insert one by one (NO .select())
      for (const prop of newProperties) {
        const { error: insertError } = await supabase
          .from("properties")
          .insert({
            title: prop.title,
            description: prop.description,
            property_type: prop.property_type,
            address: prop.address,
            city: prop.city,
            state: prop.state,
            country: prop.country,
            postal_code: prop.postal_code,
            price_per_night: prop.price,
            bedrooms: prop.bedrooms,
            bathrooms: prop.bathrooms,
            max_guests: prop.guests,
            amenities: prop.amenities,
            host_id: user.id,
            is_active: true,
          });

        if (insertError) throw insertError;

        // ✅ 5. Fetch the latest row
        const { data: insertedRow, error: fetchError } = await supabase
          .from("properties")
          .select("*")
          .eq("title", prop.title)
          .eq("host_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .single();

        if (fetchError) throw fetchError;

        insertedProperties.push(insertedRow);

        // ✅ 6. Insert into recommended_properties (no .select())
        const { error: recError } = await supabase
          .from("recommended_properties")
          .insert({
            property_id: insertedRow.id,
            created_at: new Date().toISOString(),
            user_id:user.id,
          });

        if (recError) throw recError;
      }

      return insertedProperties;
    },

    // ✅ 7. Refresh queries
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["recommended_properties"] });
    },
  });
};
