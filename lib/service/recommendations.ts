// Function to call server route
export const getRecommendations = async (
  payload: any,
  setLoading: (loading: boolean) => void,
  ReccreateProperty: { mutate: (data: any) => void }
) => {
  setLoading(true);
console.log(payload)
  try {
    // 👇 Call your server route in stead of external API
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

    const data = await res.json();
    ReccreateProperty.mutate(data);

    return data;
  } catch (err: any) {
    console.error("Error fetching recommendations:", err);
    throw err;
  } finally {
    setLoading(false);
  }
};
