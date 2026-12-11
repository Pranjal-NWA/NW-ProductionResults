import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./auth.css";
import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import LoginPage from "./pages/LandingPage/LoginPage";
import SignupPage from "./pages/LandingPage/SignupPage";
import ProductionLookup from "./pages/ProductionLookup";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <NotificationProvider>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<ProductionLookup />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </NotificationProvider>
  </BrowserRouter>,
);
