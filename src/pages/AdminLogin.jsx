import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import PasswordInput from "./PasswordInput";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("admin@mz.com");
  const [password, setPassword] = useState("admin12345");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    if (loading) return;

    setMsg("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { email, password });

      localStorage.setItem("admin_access_token", res.data.access_token);

      navigate("/admin/dashboard");
    } catch (err) {
      const detail = err?.response?.data?.detail;
      const fallback = err?.message || "Erreur de connexion admin";
      setMsg(detail || fallback);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
      <div
        style={{
          width: "min(520px, 92vw)",
          background: "rgba(15,23,51,.85)",
          border: "1px solid rgba(255,255,255,.08)",
          borderRadius: 16,
          padding: 18,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800 }}>Connexion Admin</div>
            <div style={{ opacity: 0.75, fontSize: 13, marginTop: 4 }}>
              Accès au tableau de bord MZ Logistic.
            </div>
          </div>

          <button
            onClick={() => navigate("/")}
            style={{
              background: "rgba(255,255,255,.06)",
              border: "1px solid rgba(255,255,255,.10)",
              color: "white",
              borderRadius: 12,
              padding: "10px 12px",
              cursor: "pointer",
              fontWeight: 700,
              height: 42,
            }}
            type="button"
          >
            Accueil
          </button>
        </div>

        <form onSubmit={onSubmit} style={{ display: "grid", gap: 12, marginTop: 14 }}>
          <div>
            <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 6 }}>Email</div>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@mz.com"
              disabled={loading}
              style={{
                width: "100%",
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,.10)",
                background: "rgba(255,255,255,.04)",
                color: "white",
                padding: "12px 12px",
                outline: "none",
              }}
            />
          </div>

          <div>
            <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 6 }}>Mot de passe</div>
            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              borderRadius: 12,
              border: "1px solid rgba(110,168,255,.35)",
              background: "rgba(110,168,255,.15)",
              color: "white",
              padding: "12px 14px",
              cursor: loading ? "not-allowed" : "pointer",
              fontWeight: 800,
              marginTop: 4,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>

          {msg && (
            <div
              style={{
                borderRadius: 12,
                border: "1px solid rgba(255,92,119,.35)",
                background: "rgba(255,255,255,.04)",
                padding: "10px 12px",
                fontSize: 13,
              }}
            >
              {msg}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}