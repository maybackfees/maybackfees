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
import { Trophy, Clock, Zap } from "lucide-react";

interface IntermissionData {
  isActive: boolean;
  endTime: string;
  winners: Array<{
    rank: number;
    wallet: string;
    volume: number;
    reward: number;
    paid: boolean;
  }>;
}

interface IntermissionPageProps {
  roundNumber: number;
  totalVolume: number;
  feePool: number;
  intermission: IntermissionData;
}

export default function IntermissionPage({ roundNumber, totalVolume, feePool, intermission }: IntermissionPageProps) {
  const [timeRemaining, setTimeRemaining] = useState({ seconds: 0 });

  useEffect(() => {
    if (!intermission.endTime) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const end = new Date(intermission.endTime).getTime();
      const diff = Math.max(0, end - now);

      const seconds = Math.floor(diff / 1000);

      setTimeRemaining({ seconds });
    }, 100);

    return () => clearInterval(interval);
  }, [intermission.endTime]);

  return (
    <section className="min-h-screen flex items-center justify-center bg-gradient-to-b from-primary/10 to-background py-20">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-6">
            <div className="inline-flex items-center gap-3 px-6 py-3 bg-primary/10 rounded-full border-2 border-primary">
              <Zap className="w-6 h-6 text-primary animate-pulse" />
              <span className="text-2xl font-black uppercase text-primary">Intermission</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tight" data-testid="heading-intermission">
              Round #{roundNumber} Complete!
            </h1>
            
            <p className="text-xl text-muted-foreground">
              Processing payments to winners...
            </p>

            <div className="flex items-center justify-center gap-4 pt-4">
              <Clock className="w-8 h-8 text-primary" />
              <div className="text-6xl font-black tabular-nums" data-testid="text-intermission-timer">
                {String(timeRemaining.seconds).padStart(2, "0")}s
              </div>
            </div>
            <p className="text-sm text-muted-foreground">Next round starts in...</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground mb-2">Total Volume</div>
                  <div className="text-3xl font-black" data-testid="text-intermission-volume">
                    {totalVolume.toFixed(2)} SOL
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground mb-2">Fee Pool Distributed</div>
                  <div className="text-3xl font-black text-primary" data-testid="text-intermission-pool">
                    {feePool.toFixed(4)} SOL
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground mb-2">Winners</div>
                  <div className="text-3xl font-black">{intermission.winners.length}</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="text-3xl font-black uppercase flex items-center gap-3">
                <Trophy className="w-8 h-8 text-primary" />
                Round Winners
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="font-bold">Rank</TableHead>
                      <TableHead className="font-bold">Wallet</TableHead>
                      <TableHead className="font-bold text-right">Volume (SOL)</TableHead>
                      <TableHead className="font-bold text-right">Reward Sent</TableHead>
                      <TableHead className="font-bold text-center">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {intermission.winners.map((winner) => {
                      const actualPayout = winner.reward * 0.9;
                      return (
                        <TableRow
                          key={winner.rank}
                          className={`hover-elevate transition-all ${
                            winner.rank === 1 ? "bg-primary/5" : ""
                          }`}
                          data-testid={`row-intermission-winner-${winner.rank}`}
                        >
                          <TableCell className="font-bold">
                            {winner.rank === 1 && (
                              <span className="inline-flex items-center gap-1">
                                <Trophy className="w-4 h-4 text-primary" />
                                {winner.rank}
                              </span>
                            )}
                            {winner.rank !== 1 && winner.rank}
                          </TableCell>
                          <TableCell className="font-mono font-medium">
                            <a
                              href={`https://solscan.io/account/${winner.wallet}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline"
                              data-testid={`link-intermission-wallet-${winner.rank}`}
                            >
                              {winner.wallet.slice(0, 4)}…{winner.wallet.slice(-4)}
                            </a>
                          </TableCell>
                          <TableCell className="text-right font-semibold tabular-nums">
                            {winner.volume.toFixed(4)}
                          </TableCell>
                          <TableCell className="text-right font-bold text-primary tabular-nums">
                            {actualPayout.toFixed(4)} SOL
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-500 text-sm font-semibold">
                              <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
                              Processing
                            </span>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
