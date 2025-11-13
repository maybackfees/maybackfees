import Navigation from "@/components/Navigation";
import RewardsHistory from "@/components/RewardsHistory";

export default function RewardsHistoryPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-20">
        <RewardsHistory />
      </div>
    </div>
  );
}
