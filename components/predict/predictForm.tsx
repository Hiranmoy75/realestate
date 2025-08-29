"use client";

import { usePredict } from "@/lib/hooks/use-predict";



export default function PredictForm() {
  const predict = usePredict();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    predict.mutate({
      total_area: Number(form.get("total_area")),
      bhk: Number(form.get("bhk")),
      baths: Number(form.get("baths")),
      balcony: form.get("balcony") === "on",
      location: String(form.get("location") || ""),
    });
  }
console.log(predict)
  return (
    <form onSubmit={onSubmit} className="grid gap-4 bg-white p-6 rounded-2xl shadow">
      <label className="grid gap-1">
        <span>Total Area (sqft)</span>
        <input name="total_area" type="number" required className="border rounded p-2" />
      </label>

      <label className="grid gap-1">
        <span>BHK</span>
        <input name="bhk" type="number" required className="border rounded p-2" />
      </label>

      <label className="grid gap-1">
        <span>Baths</span>
        <input name="baths" type="number" required className="border rounded p-2" />
      </label>

      <label className="grid gap-1">
        <span>Location</span>
        <input name="location" type="text" required className="border rounded p-2" />
      </label>

      <label className="flex items-center gap-2">
        <input type="checkbox" name="balcony" />
        <span>Balcony</span>
      </label>

      <button
        type="submit"
        className="bg-black text-white px-4 py-2 rounded disabled:opacity-60"
        disabled={predict.isPending}
      >
        {predict.isPending ? "Predicting…" : "Predict Price"}
      </button>

      {predict.isError && (
        <p className="text-red-600">Error: {predict.error?.message}</p>
      )}

      {predict.isSuccess && (
        <div className="mt-4 p-4 rounded bg-emerald-50">
          <div className="text-sm text-emerald-800">Estimated Price:</div>
          <div className="text-2xl font-bold">{predict.data.price_readable}</div>
          <div className="text-slate-500 text-sm">
            ≈ ₹{Math.round(predict.data.price_inr).toLocaleString("en-IN")}
          </div>
        </div>
      )}
    </form>
  );
}
