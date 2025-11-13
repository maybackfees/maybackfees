import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { SiX } from "react-icons/si";

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-background/95 backdrop-blur-sm border-b border-border shadow-sm"
          : "bg-background/80 backdrop-blur-sm"
      }`}
      data-testid="navigation-bar"
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link href="/" className="text-2xl md:text-3xl font-black tracking-tight hover-elevate active-elevate-2 transition-transform" data-testid="link-logo">
            <span className="text-primary">MAY</span>
            <span className="text-foreground">BACK</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link href="/how-it-works" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" data-testid="link-how-it-works">
              How It Works
            </Link>
            <Link href="/live-rounds" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" data-testid="link-live-rounds">
              Live Rounds
            </Link>
            <Link href="/rewards-history" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" data-testid="link-rewards-history">
              Rewards History
            </Link>
            <Link href="/why-traders" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" data-testid="link-why-traders">
              Why Traders Care
            </Link>
            <Link href="/faq" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors" data-testid="link-faq">
              FAQ
            </Link>
          </div>

          <Button
            size="sm"
            className="rounded-full font-semibold hover-elevate active-elevate-2"
            data-testid="button-follow-x"
            asChild
          >
            <a href="https://x.com/maybackfees" target="_blank" rel="noopener noreferrer">
              <SiX className="w-4 h-4 mr-2" />
              Follow on X
            </a>
          </Button>
        </div>
      </div>
    </nav>
  );
}
