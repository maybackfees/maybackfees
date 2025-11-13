import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import { Trophy } from "lucide-react";

export default function LiveRounds() {
  const [timeRemaining, setTimeRemaining] = useState({ minutes: 0, seconds: 0 });
  const [progress, setProgress] = useState(0);

  const { data: roundData } = useQuery<{
    round: {
      roundNumber: number;
      startTime: string;
      endTime: string;
      totalVolume: number;
      feePool: number;
      status: string;
    };
    leaderboard: Array<{
      rank: number;
      wallet: string;
      volume: number;
      poolPercent: number;
      reward: number;
    }>;
  }>({
    queryKey: ['/api/rounds/current'],
    refetchInterval: 2000,
  });

  useEffect(() => {
    if (!roundData?.round.endTime) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const end = new Date(roundData.round.endTime).getTime();
      const diff = Math.max(0, end - now);

      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);

      const totalSeconds = minutes * 60 + seconds;
      const progressPercent = (totalSeconds / 300) * 100;

      setTimeRemaining({ minutes, seconds });
      setProgress(progressPercent);
    }, 100);

    return () => clearInterval(interval);
  }, [roundData?.round.endTime]);

  return (
    <section id="live-rounds" className="py-20 md:py-32 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight mb-4" data-testid="heading-live-rounds">
              Live Round
            </h2>
          </div>

          <div className="grid lg:grid-cols-5 gap-8">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-2xl font-black uppercase">Round Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">Round:</span>
                    <span className="text-2xl font-black" data-testid="text-round-info-number">
                      #{roundData?.round.roundNumber || 1}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground font-medium">Time Left:</span>
                      <span className="text-2xl font-black tabular-nums" data-testid="text-time-left">
                        {String(timeRemaining.minutes).padStart(2, "0")}:
                        {String(timeRemaining.seconds).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="w-full bg-border rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-1000 ease-linear rounded-full"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">Total Volume:</span>
                    <span className="text-2xl font-black" data-testid="text-total-volume">
                      {(roundData?.round.totalVolume || 0).toFixed(2)} SOL
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">Fee Pool:</span>
                    <span className="text-2xl font-black text-primary" data-testid="text-fee-pool-info">
                      {(roundData?.round.feePool || 0).toFixed(4)} SOL
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle className="text-2xl font-black uppercase">Top 10 Leaderboard</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="font-bold">Rank</TableHead>
                        <TableHead className="font-bold">Wallet</TableHead>
                        <TableHead className="font-bold text-right">Volume (SOL)</TableHead>
                        <TableHead className="font-bold text-right">% of Pool</TableHead>
                        <TableHead className="font-bold text-right">Expected Reward</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(!roundData?.leaderboard || roundData.leaderboard.length === 0) && (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            No trades yet this round...
                          </TableCell>
                        </TableRow>
                      )}
                      {roundData?.leaderboard?.map((entry) => (
                        <TableRow
                          key={entry.rank}
                          className={`hover-elevate transition-all ${
                            entry.rank === 1 ? "bg-primary/5" : ""
                          }`}
                          data-testid={`row-leaderboard-${entry.rank}`}
                        >
                          <TableCell className="font-bold">
                            {entry.rank === 1 && (
                              <span className="inline-flex items-center gap-1">
                                <Trophy className="w-4 h-4 text-primary" />
                                {entry.rank}
                              </span>
                            )}
                            {entry.rank !== 1 && entry.rank}
                          </TableCell>
                          <TableCell className="font-mono font-medium">
                            <a
                              href={`https://solscan.io/account/${entry.wallet}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline"
                              data-testid={`link-wallet-${entry.rank}`}
                            >
                              {entry.wallet.slice(0, 4)}…{entry.wallet.slice(-4)}
                            </a>
                          </TableCell>
                          <TableCell className="text-right font-semibold tabular-nums">
                            {entry.volume.toFixed(4)}
                          </TableCell>
                          <TableCell className="text-right font-semibold tabular-nums">
                            {entry.poolPercent.toFixed(1)}%
                          </TableCell>
                          <TableCell className="text-right font-bold text-primary tabular-nums">
                            {entry.reward.toFixed(4)} SOL
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
