import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ScrollToTop from "@/components/ScrollToTop";
import SmoothScroll from "@/components/SmoothScroll";
import Preloader from "@/components/Preloader";

// Route-level code splitting — each page is a separate JS chunk
const Index = lazy(() => import("./pages/Index"));
const Fleet = lazy(() => import("./pages/Fleet"));
// Preserved for future re-enabling without deleting code
const CarDetail = lazy(() => import("./pages/CarDetail"));
const NotFound = lazy(() => import("./pages/NotFound"));
// Hidden for now — uncomment to re-enable the Smoove Concierge demo chat widget
// const DemoChatWidget = lazy(() => import("./components/DemoChatWidget"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Preloader />
        <SmoothScroll>
          <ScrollToTop />
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/fleet" element={<Fleet />} />
              {/* Hide individual vehicle pages: redirect any /fleet/* request to /#fleet */}
              <Route path="/fleet/:slug" element={<Navigate to="/#fleet" replace />} />
              <Route path="/fleet/*" element={<Navigate to="/#fleet" replace />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          {/* Hidden for now — uncomment to re-enable the Smoove Concierge demo chat widget
          <Suspense fallback={null}>
            <DemoChatWidget />
          </Suspense>
          */}
        </SmoothScroll>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
