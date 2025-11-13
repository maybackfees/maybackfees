import Navigation from "@/components/Navigation";
import LiveRounds from "@/components/LiveRounds";

export default function LiveRoundsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-20">
        <LiveRounds />
      </div>
    </div>
  );
}
