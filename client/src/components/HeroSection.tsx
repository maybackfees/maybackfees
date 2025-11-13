import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";

export default function HeroSection() {
  const [animationComplete, setAnimationComplete] = useState(false);
  const [taglineText, setTaglineText] = useState("");
  const [timeRemaining, setTimeRemaining] = useState({ minutes: 0, seconds: 0 });
  const [progress, setProgress] = useState(0);

  const { data: roundData } = useQuery<{
    round: {
      roundNumber: number;
      endTime: string;
      totalVolume: number;
      feePool: number;
    };
    leaderboard: any[];
  }>({
    queryKey: ['/api/rounds/current'],
    refetchInterval: 2000,
  });

  const { data: treasuryData } = useQuery<{ balance: number }>({
    queryKey: ['/api/treasury/balance'],
    refetchInterval: 5000,
  });

  const fullTagline = "5-minute fee rounds for the traders who move the market.";

  useEffect(() => {
    const timeout = setTimeout(() => setAnimationComplete(true), 2000);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!animationComplete) return;

    let index = 0;
    const interval = setInterval(() => {
      if (index <= fullTagline.length) {
        setTaglineText(fullTagline.slice(0, index));
        index++;
      } else {
        clearInterval(interval);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [animationComplete]);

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
    <section className="relative min-h-screen flex items-center justify-center bg-background overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
      
      <div className="container mx-auto px-4 py-20 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="text-center lg:text-left space-y-8">
              <div className="space-y-4">
                <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight">
                  {["M", "A", "Y", "B", "A", "C", "K"].map((letter, index) => (
                    <span
                      key={index}
                      className={`inline-block animate-slide-up ${
                        index < 3 ? "text-primary" : "text-foreground"
                      }`}
                      style={{
                        animationDelay: `${index * 100}ms`,
                        animationFillMode: "both",
                      }}
                    >
                      {letter}
                    </span>
                  ))}
                </h1>
                
                <div className="h-16 md:h-20">
                  <p className="text-lg md:text-xl text-muted-foreground font-medium min-h-[3rem]">
                    {taglineText}
                    {animationComplete && taglineText.length < fullTagline.length && (
                      <span className="inline-block w-0.5 h-5 bg-primary ml-1 animate-pulse" />
                    )}
                  </p>
                </div>
              </div>

              <div className="flex justify-center lg:justify-start">
                <Link href="/how-it-works">
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-lg font-semibold border-primary text-primary hover:bg-primary/5"
                    data-testid="button-how-it-works"
                  >
                    How Mayback Works
                  </Button>
                </Link>
              </div>
            </div>

            <div className="flex justify-center lg:justify-end" data-testid="hero-timer">
              <div className="relative">
                <svg className="w-72 h-72 md:w-96 md:h-96 -rotate-90" viewBox="0 0 200 200">
                  <circle
                    cx="100"
                    cy="100"
                    r="85"
                    fill="none"
                    stroke="hsl(var(--border))"
                    strokeWidth="8"
                  />
                  <circle
                    cx="100"
                    cy="100"
                    r="85"
                    fill="none"
                    stroke="hsl(var(--primary))"
                    strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 85}`}
                    strokeDashoffset={`${2 * Math.PI * 85 * (1 - progress / 100)}`}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-linear"
                    style={{
                      filter: "drop-shadow(0 0 8px hsl(var(--primary) / 0.4))",
                    }}
                  />
                </svg>

                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center space-y-6">
                    <div className="text-5xl md:text-6xl font-black text-foreground tabular-nums" data-testid="text-timer">
                      {String(timeRemaining.minutes).padStart(2, "0")}:
                      {String(timeRemaining.seconds).padStart(2, "0")}
                    </div>
                    
                    <div className="space-y-2 text-sm md:text-base">
                      <div className="flex items-center justify-between gap-8">
                        <span className="text-muted-foreground">Current Round:</span>
                        <span className="font-bold text-foreground" data-testid="text-round-number">
                          #{roundData?.round.roundNumber || 1}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-8">
                        <span className="text-muted-foreground">Fee Pool:</span>
                        <span className="font-bold text-primary" data-testid="text-fee-pool">
                          {(roundData?.round.feePool || 0).toFixed(4)} SOL
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-8">
                        <span className="text-muted-foreground">Treasury Balance:</span>
                        <span className="font-bold text-green-500" data-testid="text-treasury-balance">
                          {(treasuryData?.balance || 0).toFixed(4)} SOL
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-8">
                        <span className="text-muted-foreground">Active Traders:</span>
                        <span className="font-bold text-foreground" data-testid="text-active-traders">
                          {roundData?.leaderboard?.length || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-slide-up {
          animation: slide-up 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>
    </section>
  );
}
