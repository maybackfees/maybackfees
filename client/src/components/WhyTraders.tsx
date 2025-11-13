import { DollarSign, Clock, Activity } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: DollarSign,
    title: "Earn While You Trade",
    description:
      "Instead of fees just going to platforms and devs, Mayback returns 100% of creator fees back to the most active wallets.",
  },
  {
    icon: Clock,
    title: "Short, Addictive 10-Minute Rounds",
    description:
      "The short window makes everything feel like a game or tournament. Traders can jump in, grind a round, and see immediate outcomes.",
  },
  {
    icon: Activity,
    title: "Pure On-Chain Performance",
    description:
      "Rewards are based on raw volume and activity, not clout, follower count, or social status.",
  },
];

export default function WhyTraders() {
  return (
    <section id="why-traders" className="py-20 md:py-32 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight" data-testid="heading-why-traders">
              Why Mayback Matters for Traders
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={index}
                  className="hover-elevate transition-all duration-300 hover:-translate-y-1 overflow-visible"
                  data-testid={`card-feature-${index + 1}`}
                >
                  <CardContent className="p-8 space-y-4">
                    <div className="w-14 h-14 rounded-lg bg-primary flex items-center justify-center">
                      <Icon className="w-7 h-7 text-primary-foreground" />
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className="text-xl font-bold text-foreground">
                        {feature.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {feature.description}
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
