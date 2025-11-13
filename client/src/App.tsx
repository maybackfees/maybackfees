import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/Home";
import HowItWorksPage from "@/pages/HowItWorksPage";
import LiveRoundsPage from "@/pages/LiveRoundsPage";
import RewardsHistoryPage from "@/pages/RewardsHistoryPage";
import WhyTradersPage from "@/pages/WhyTradersPage";
import FAQPage from "@/pages/FAQPage";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/how-it-works" component={HowItWorksPage} />
      <Route path="/live-rounds" component={LiveRoundsPage} />
      <Route path="/rewards-history" component={RewardsHistoryPage} />
      <Route path="/why-traders" component={WhyTradersPage} />
      <Route path="/faq" component={FAQPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
