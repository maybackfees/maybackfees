import { ArrowUpRight, TrendingUp, Coins } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const steps = [
  {
    icon: ArrowUpRight,
    number: "1",
    title: "Trade in the Mayback window",
    description:
      "Any supported trades (buys + sells) during a given 10-minute window count toward a wallet's volume.",
  },
  {
    icon: TrendingUp,
    number: "2",
    title: "Climb the volume leaderboard",
    description:
      "Mayback ranks wallets by trading volume in that round and shows them in a live leaderboard.",
  },
  {
    icon: Coins,
    number: "3",
    title: "Collect fee rewards automatically",
    description:
      "100% of creator fees from that window are split proportionally among top wallets, based on their share of volume.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 md:py-32 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight" data-testid="heading-how-it-works">
              How Mayback Works
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
              Mayback tracks trading volume in rolling 10-minute windows. The wallets that move the
              most size get the biggest share of the creator fees for that round.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <Card
                  key={index}
                  className="relative border-t-4 border-t-primary hover-elevate transition-all duration-300 hover:-translate-y-1 overflow-visible"
                  data-testid={`card-step-${index + 1}`}
                >
                  <CardContent className="p-8 space-y-4">
                    <div className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="w-7 h-7 text-primary" />
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-foreground">
                        {step.number}. {step.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
