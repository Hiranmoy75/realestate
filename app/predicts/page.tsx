import { MainLayout } from "@/components/layout/main-layout";
import PredictForm from "@/components/predict/predictForm";


export default function Page() {
  return (
     <MainLayout>
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-xl w-full">
        <h1 className="text-3xl font-bold">Real Estate Price Predictor</h1>
        <p className="text-slate-600 mt-1">Fill in property details to get estimated price.</p>
        <div className="mt-6">
          <PredictForm />
        </div>
      </div>
    </div>
    </MainLayout>
  );
}
