// Main app component - sets up routing and global providers for our FBLA project
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import Navbar from "@/components/layout/Navbar";
import Home from "@/pages/Home";
import Discover from "@/pages/Discover";
import BusinessDetail from "@/pages/BusinessDetail";
import Community from "@/pages/Community";
import Favorites from "@/pages/Favorites";
import NotFound from "@/pages/not-found";

// Router component handles all the page navigation using wouter (lightweight alternative to react-router)
function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/discover" component={Discover} />
      <Route path="/business/:id" component={BusinessDetail} />
      <Route path="/community" component={Community} />
      <Route path="/favorites" component={Favorites} />
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

// QueryClientProvider wraps everything so any component can fetch data with React Query
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Navbar />
      {/* pt-16 offsets content below the fixed navbar */}
      <div className="min-h-screen pt-16">
        <Router />
      </div>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
