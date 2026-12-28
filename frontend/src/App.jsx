
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Onboarding from "./pages/Onboarding";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Home from "./pages/Home";
import Explore from "./pages/Explore";
import EquipmentMarketplace from "./pages/EquipmentMarketplace";
import "./App.css";
import AddEquipment from "./pages/AddEquipment";
import MyListings from "./pages/MyListings";
import EditEquipment from "./pages/EditEquipment";
import EquipmentDetails from "./pages/EquipmentDetails";
import MyPurchases from "./pages/MyPurchases";
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Homepage */}
          <Route path="/" element={<Landing />} />
          <Route path="/landing" element={<Landing />} />
          <Route path="/home" element={<Landing />} />
          <Route path="/explore" element={<Explore />} />
<Route path="/equipment" element={<EquipmentMarketplace />} />
<Route path="/equipment/add" element={<AddEquipment />} />
<Route path="/equipment/my-listings" element={<MyListings />} />
<Route path="/equipment/my-purchases" element={<MyPurchases />} />
<Route path="/equipment/:id/edit" element={<EditEquipment />} />
<Route path="/equipment/:id" element={<EquipmentDetails />} />
          {/* Authentication */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/home" element={<Home />} />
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
