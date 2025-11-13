import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Trophy, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export default function RewardsHistory() {
  const [expandedRound, setExpandedRound] = useState<number | null>(null);

  const { data: history } = useQuery<Array<{
    roundNumber: number;
    completedAt: string;
    totalVolume: number;
    feePool: number;
    winners: Array<{
      rank: number;
      wallet: string;
      volume: number;
      reward: number;
    }>;
  }>>({
    queryKey: ['/api/rounds/history'],
    refetchInterval: 10000,
  });

  return (
    <section className="py-20 md:py-32 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight mb-4" data-testid="heading-rewards-history">
              Rewards History
            </h2>
            <p className="text-lg text-muted-foreground">
              All completed rounds and reward distributions
            </p>
          </div>

          {!history || history.length === 0 ? (
            <Card>
              <CardContent className="py-20 text-center">
                <p className="text-muted-foreground text-lg">
                  No completed rounds yet. First round will complete in a few minutes!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-8">
              {history.map((round) => (
                <Card
                  key={round.roundNumber}
                  className="overflow-hidden border-2"
                  data-testid={`card-round-${round.roundNumber}`}
                >
                  <CardHeader
                    className="bg-muted/30 cursor-pointer hover-elevate"
                    onClick={() =>
                      setExpandedRound(
                        expandedRound === round.roundNumber ? null : round.roundNumber
                      )
                    }
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Trophy className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-2xl font-black">
                            Round #{round.roundNumber}
                          </CardTitle>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                            <Clock className="w-4 h-4" />
                            <span data-testid={`text-completed-time-${round.roundNumber}`}>
                              Completed: {new Date(round.completedAt).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-4">
                        <div className="text-center">
                          <div className="text-sm text-muted-foreground">Total Volume</div>
                          <div className="text-xl font-bold" data-testid={`text-volume-${round.roundNumber}`}>
                            {(round.totalVolume || 0).toFixed(2)} SOL
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-sm text-muted-foreground">Distributed</div>
                          <div className="text-xl font-bold text-primary" data-testid={`text-distributed-${round.roundNumber}`}>
                            {(round.feePool || 0).toFixed(4)} SOL
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-sm text-muted-foreground">Winners</div>
                          <div className="text-xl font-bold">
                            {round.winners.length}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  {expandedRound === round.roundNumber && (
                    <CardContent className="p-6">
                      <div className="mb-4">
                        <Badge className="bg-primary/10 text-primary hover:bg-primary/20">
                          Top {round.winners.length} Traders - Rewards Paid
                        </Badge>
                      </div>

                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="font-bold">Rank</TableHead>
                              <TableHead className="font-bold">Wallet</TableHead>
                              <TableHead className="font-bold text-right">Volume (SOL)</TableHead>
                              <TableHead className="font-bold text-right">Reward Paid</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {round.winners.map((winner) => (
                              <TableRow
                                key={winner.rank}
                                className={`hover-elevate transition-all ${
                                  winner.rank === 1 ? "bg-primary/5" : ""
                                }`}
                                data-testid={`row-winner-${round.roundNumber}-${winner.rank}`}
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
                                    data-testid={`link-winner-wallet-${round.roundNumber}-${winner.rank}`}
                                  >
                                    {winner.wallet.slice(0, 4)}…{winner.wallet.slice(-4)}
                                  </a>
                                </TableCell>
                                <TableCell className="text-right font-semibold tabular-nums">
                                  {winner.volume.toFixed(4)}
                                </TableCell>
                                <TableCell className="text-right font-bold text-primary tabular-nums">
                                  {winner.reward.toFixed(4)} SOL
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      <div className="mt-6 pt-6 border-t text-center">
                        <p className="text-sm text-muted-foreground">
                          All rewards calculated and ready for distribution
                        </p>
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          )}

          <div className="mt-12 text-center">
            <p className="text-muted-foreground">
              {history && history.length > 0 
                ? `Showing latest ${history.length} rounds` 
                : 'Waiting for first round to complete...'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
