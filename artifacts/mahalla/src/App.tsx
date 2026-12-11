import { type ReactNode, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ErrorBoundary } from "@/components/error-boundary";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Shell } from "@/components/shell";
import NotFound from "@/pages/not-found";
import RadarPage from "@/pages/radar";
import JanazahDetailPage from "@/pages/janazah-detail";
import CarePage from "@/pages/care";
import LedgerPage from "@/pages/ledger";
import LoginPage from "@/pages/login";
import { Route, Switch, useLocation, Router as WouterRouter } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { DemoBanner } from "@/demo/banner";

const HASH_ROUTING = import.meta.env.VITE_HASH_ROUTING === "1";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 15000, retry: 1, refetchOnWindowFocus: true } },
});

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  return null;
}

function Router() {
  return (
    <Shell>
      <ScrollToTop />
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/" component={RadarPage} />
          <Route path="/janazah/:id" component={JanazahDetailPage} />
          <Route path="/care" component={CarePage} />
          <Route path="/ledger" component={LedgerPage} />
          <Route path="/login" component={LoginPage} />
          <Route component={NotFound} />
        </Switch>
      </RoutedErrorBoundary>
    </Shell>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {import.meta.env.VITE_DEMO === "1" && <DemoBanner />}
        <WouterRouter {...(HASH_ROUTING ? { hook: useHashLocation } : { base: import.meta.env.BASE_URL.replace(/\/$/, "") })}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
