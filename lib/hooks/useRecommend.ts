import { useQuery } from "@tanstack/react-query"

export const useRecommend = (wishlist: any[]) => {
  return useQuery({
    queryKey: ["recommendations", wishlist],
    queryFn: async () => {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wishlist }),
      })
      if (!res.ok) throw new Error("Failed to fetch recommendations")
      return res.json()
    },
    enabled: !!wishlist && wishlist.length > 0, // only run if wishlist exists
  })
}
