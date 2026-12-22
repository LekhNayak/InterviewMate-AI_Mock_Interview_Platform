import { lazy, Suspense } from "react";
import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useProfile } from "@/lib/queries";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import ErrorBoundary from "@/components/ErrorBoundary";
import PageLoader from "@/components/PageLoader";
import Index from "./pages/Index";

// Every page but the landing page is its own download, so a first visit does not carry the dashboard's charts.
const Auth = lazy(() => import("./pages/Auth"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Interview = lazy(() => import("./pages/Interview"));
const JdOnboarding = lazy(() => import("./pages/JdOnboarding"));
const Reviews = lazy(() => import("./pages/Reviews"));
const NotFound = lazy(() => import("./pages/NotFound"));

/** Sends visitors without a session to the sign-in page. A server error is not a sign-out. */
const SignedIn = ({ children }: { children: ReactNode }) => {
  const { data: profile } = useProfile();
  return profile === null ? <Navigate to="/auth" replace /> : children;
};

// Also covers an old tab asking for page code that a newer deployment replaced: reloading fixes it.
const CrashScreen = (
  <div className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center">
    <h1 className="text-xl font-semibold text-gray-900">Something went wrong</h1>
    <p className="text-sm text-gray-500">Reload the page to continue.</p>
    <button onClick={() => window.location.reload()} className="rounded-xl bg-[#252525] px-4 py-2 text-sm font-medium text-white hover:bg-black">
      Reload
    </button>
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <ErrorBoundary fallback={CrashScreen}>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/dashboard" element={<SignedIn><Dashboard /></SignedIn>} />
              {/* Not wrapped: losing the session must not close a running interview. */}
              <Route path="/interview" element={<Interview />} />
              <Route path="/jd/onboarding" element={<SignedIn><JdOnboarding /></SignedIn>} />
              <Route path="/reviews" element={<SignedIn><Reviews /></SignedIn>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ErrorBoundary>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
