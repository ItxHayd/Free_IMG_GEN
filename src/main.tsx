import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Toaster } from "sonner";

import "./styles/index.css";
import { GOOGLE_CLIENT_ID } from "./lib/config";
import { AuthProvider } from "./context/AuthProvider";
import { GenerationProvider } from "./context/GenerationProvider";
import { RateLimitProvider } from "./context/RateLimitProvider";
import ProtectedRoute from "./utils/ProtectedRoute";
import ScrollBridge from "./components/ScrollBridge";
import AppLayout from "./layouts/AppLayout";
import AuthLayout from "./layouts/AuthLayout";
import LandingPage from "./pages/LandingPage";
import GeneratorPage from "./pages/GeneratorPage";
import HistoryPage from "./pages/HistoryPage";
import PricingPage from "./pages/PricingPage";
import LoginPage from "./pages/LoginPage";
import SignUpPage from "./pages/SignUpPage";
import NotFoundPage from "./pages/NotFoundPage";

const router = createBrowserRouter([
  {
    element: <ScrollBridge />,
    children: [
      { path: "/", element: <LandingPage /> },
      {
        element: (
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        ),
        children: [
          { path: "/home", element: <GeneratorPage /> },
          { path: "/history", element: <HistoryPage /> },
        ],
      },
      { path: "/pricing", element: <PricingPage /> },
      {
        element: <AuthLayout />,
        children: [
          { path: "/login", element: <LoginPage /> },
          { path: "/signup", element: <SignUpPage /> },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <RateLimitProvider>
        <GenerationProvider>
          {GOOGLE_CLIENT_ID ? (
            <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
              <RouterProvider router={router} />
            </GoogleOAuthProvider>
          ) : (
            <RouterProvider router={router} />
          )}
          <Toaster position="bottom-center" theme="dark" />
        </GenerationProvider>
      </RateLimitProvider>
    </AuthProvider>
  </StrictMode>,
);
