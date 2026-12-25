
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Onboarding from "./pages/Onboarding";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Home from "./pages/Home";

import "./App.css";
import Explore from "./pages/Explore";
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        
<Routes>
  {/* Shared homepage - before and after login */}
<Route path="/explore" element={<Explore />} />
<Route path="/landing" element={<Landing />} />
<Route path="/home" element={<Landing />} />
  {/* Authentication pages */}
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route path="/forgot-password" element={<ForgotPassword />} />

  {/* Protected routes */}
  <Route element={<ProtectedRoute />}>
  <Route path="/home" element={<home />} />
    <Route path="/onboarding" element={<Onboarding />} />
  </Route>

  {/* Unknown routes */}
  <Route path="*" element={<Navigate to="/" replace />} />
</Routes>

      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
