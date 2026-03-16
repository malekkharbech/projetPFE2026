import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import AdminLogin from "./pages/AdminLogin";
import ShipperLogin from "./pages/ShipperLogin";
import ShipperRegister from "./pages/ShipperRegister";

import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import Expediteurs from "./pages/admin/Expediteurs";
import ExpediteursApproved from "./pages/admin/ExpediteursApproved";
import AdminColis from "./pages/admin/Colis";
import ColisConfirmes from "./pages/admin/ColisConfirmes";
import ColisRefuses from "./pages/admin/ColisRefuses";
import Livreurs from "./pages/admin/Livreurs";

import ShipperDashboard from "./pages/shipper/Dashboard";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import VerifyOTP from "./pages/VerifyOTP";
import ColisForm from "./pages/shipper/ColisForm";
import TousColis from "./pages/shipper/TousColis";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        {/* Admin */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard"              element={<AdminDashboard />} />
          <Route path="expediteurs"            element={<Expediteurs />} />
          <Route path="expediteurs/approuves"  element={<ExpediteursApproved />} />
          <Route path="livreurs"               element={<Livreurs />} />
          <Route path="colis"                  element={<AdminColis />} />
          <Route path="colis/confirmes"        element={<ColisConfirmes />} />
          <Route path="colis/refuses"          element={<ColisRefuses />} />
        </Route>

        {/* Expéditeur */}
        <Route path="/expediteur" element={<Navigate to="/expediteur/register" replace />} />
        <Route path="/expediteur/register"           element={<ShipperRegister />} />
        <Route path="/expediteur/login"              element={<ShipperLogin />} />
        <Route path="/expediteur/dashboard"          element={<ShipperDashboard />} />
        <Route path="/expediteur/colis/nouveau"      element={<ColisForm />} />
        <Route path="/expediteur/colis/:id/modifier" element={<ColisForm />} />
        <Route path="/expediteur/colis/tous"         element={<TousColis />} />

        {/* Compatibilité */}
        <Route path="/shipper"           element={<Navigate to="/expediteur/register" replace />} />
        <Route path="/shipper/register"  element={<Navigate to="/expediteur/register" replace />} />
        <Route path="/shipper/login"     element={<Navigate to="/expediteur/login" replace />} />
        <Route path="/shipper/dashboard" element={<Navigate to="/expediteur/dashboard" replace />} />

        {/* Password */}
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password"  element={<ResetPassword />} />
        <Route path="/verify-otp"      element={<VerifyOTP />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}