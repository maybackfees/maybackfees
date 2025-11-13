import Navigation from "@/components/Navigation";
import FAQ from "@/components/FAQ";

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-20">
        <FAQ />
      </div>
    </div>
  );
}
