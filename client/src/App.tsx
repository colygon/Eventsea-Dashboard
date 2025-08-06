import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import Events from "@/pages/events";
import EventDetail from "@/pages/event-detail";
import Sponsors from "@/pages/sponsors";
import Speakers from "@/pages/speakers";
import Emails from "@/pages/emails";
import RunOfShow from "@/pages/run-of-show";
import PublicEvent from "@/pages/public-event";
import Layout from "@/components/layout/layout";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* Public routes */}
      <Route path="/event/:id" component={PublicEvent} />
      
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <Layout>
          <Route path="/" component={Dashboard} />
          <Route path="/events" component={Events} />
          <Route path="/events/:id" component={EventDetail} />
          <Route path="/events/:id/sponsors" component={Sponsors} />
          <Route path="/events/:id/speakers" component={Speakers} />
          <Route path="/events/:id/emails" component={Emails} />
          <Route path="/events/:id/run-of-show" component={RunOfShow} />
        </Layout>
      )}
      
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
