import { useState } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";

const navStyle = (isActive) => ({
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid " + (isActive ? "rgba(110,168,255,.35)" : "transparent"),
  background: isActive ? "rgba(110,168,255,.12)" : "rgba(255,255,255,.02)",
  color: "white",
  textDecoration: "none",
  display: "block",
  fontSize: "0.9rem",
});

function ColisMenu() {
  const location = useLocation();
  const isColisActive = location.pathname.startsWith("/admin/colis");
  const [open, setOpen] = useState(isColisActive);

  return (
    <div>
      {/* Bouton principal Colis */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: "100%", textAlign: "left",
          padding: "10px 12px", borderRadius: 12, cursor: "pointer",
          border: isColisActive ? "1px solid rgba(110,168,255,.35)" : "1px solid transparent",
          background: isColisActive ? "rgba(110,168,255,.12)" : "rgba(255,255,255,.02)",
          color: "white", fontSize: "0.9rem",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
        <span>📦 Colis</span>
        <span style={{ fontSize: "0.7rem", opacity: 0.6, transition: "transform 0.2s", display: "inline-block", transform: open ? "rotate(180deg)" : "rotate(0deg)" }}>▼</span>
      </button>

      {/* Sous-menu déroulant */}
      {open && (
        <div style={{ marginTop: 4, marginLeft: 12, display: "flex", flexDirection: "column", gap: 3, borderLeft: "2px solid rgba(255,255,255,.08)", paddingLeft: 10 }}>
          <NavLink to="/admin/colis" end style={({ isActive }) => ({
            ...navStyle(isActive),
            padding: "8px 12px", fontSize: "0.85rem",
          })}>
            🗂️ Tous les colis
          </NavLink>
          <NavLink to="/admin/colis/confirmes" style={({ isActive }) => ({
            ...navStyle(false),
            padding: "8px 12px", fontSize: "0.85rem",
            borderColor: isActive ? "rgba(44,203,118,.35)" : "transparent",
            background: isActive ? "rgba(44,203,118,.12)" : "rgba(255,255,255,.02)",
          })}>
            ✅ Confirmés
          </NavLink>
          <NavLink to="/admin/colis/refuses" style={({ isActive }) => ({
            ...navStyle(false),
            padding: "8px 12px", fontSize: "0.85rem",
            borderColor: isActive ? "rgba(255,95,95,.35)" : "transparent",
            background: isActive ? "rgba(255,95,95,.12)" : "rgba(255,255,255,.02)",
          })}>
            ❌ Refusés
          </NavLink>
        </div>
      )}
    </div>
  );
}

export default function AdminLayout() {
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem("admin_access_token");
    navigate("/admin/login");
  }

  return (
    <div style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "280px 1fr" }}>
      <aside style={{ background: "rgba(15,23,51,.90)", borderRight: "1px solid rgba(255,255,255,.08)", padding: 16, display: "flex", flexDirection: "column" }}>

        {/* Logo */}
        <div style={{ display: "flex", gap: 12, alignItems: "center", padding: 12, borderRadius: 14, border: "1px solid rgba(255,255,255,.08)", background: "rgba(255,255,255,.03)", marginBottom: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, display: "grid", placeItems: "center", fontWeight: 900, background: "rgba(110,168,255,.18)", border: "1px solid rgba(110,168,255,.25)", color: "white" }}>MZ</div>
          <div>
            <div style={{ fontWeight: 900, color: "white" }}>MZ Logistic</div>
            <div style={{ fontSize: 12, opacity: 0.75, color: "white" }}>Espace Admin</div>
          </div>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>

          {/* Dashboard */}
          <NavLink to="/admin/dashboard" style={({ isActive }) => navStyle(isActive)}>
            📊 Dashboard
          </NavLink>

          {/* Expéditeurs */}
          <NavLink to="/admin/expediteurs" style={({ isActive }) => navStyle(isActive)}>
            👤 Expéditeurs
          </NavLink>

          {/* Livreurs */}
          <NavLink to="/admin/livreurs" style={({ isActive }) => navStyle(isActive)}>
            🚚 Livreurs
          </NavLink>

          {/* Colis — menu déroulant */}
          <ColisMenu />

        </nav>

        <button onClick={logout} style={{ marginTop: 18, width: "100%", borderRadius: 12, border: "1px solid rgba(255,92,119,.35)", background: "rgba(255,92,119,.12)", color: "white", padding: "10px 12px", cursor: "pointer", fontWeight: 800 }}>
          Se déconnecter
        </button>
      </aside>

      <main style={{ padding: 22, background: "#070b14", minHeight: "100vh" }}>
        <Outlet />
      </main>
    </div>
  );
}