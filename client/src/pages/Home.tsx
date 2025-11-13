import { useQuery } from "@tanstack/react-query";
import Navigation from "@/components/Navigation";
import HeroSection from "@/components/HeroSection";
import IntermissionPage from "@/components/IntermissionPage";

export default function Home() {
  const { data: roundData } = useQuery<{
    round: {
      roundNumber: number;
      startTime: string;
      endTime: string;
      totalVolume: number;
      feePool: number;
      status: string;
    };
    leaderboard: any[];
    intermission: {
      isActive: boolean;
      endTime: string;
      winners: Array<{
        rank: number;
        wallet: string;
        volume: number;
        reward: number;
        paid: boolean;
      }>;
    } | null;
  }>({
    queryKey: ['/api/rounds/current'],
    refetchInterval: 1000,
  });

  // Show intermission page if active
  if (roundData?.intermission?.isActive) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <IntermissionPage
          roundNumber={roundData.round.roundNumber}
          totalVolume={roundData.round.totalVolume}
          feePool={roundData.round.feePool}
          intermission={roundData.intermission}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <HeroSection />
    </div>
  );
}
