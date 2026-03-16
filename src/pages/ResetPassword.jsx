import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import "../App.css";
import PasswordInput from "./PasswordInput";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email");
  const otpCode = searchParams.get("otp");
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.newPassword !== formData.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (formData.newPassword.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          otp_code: otpCode,
          new_password: formData.newPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Mot de passe réinitialisé avec succès !");
        navigate("/expediteur/login");
      } else {
        setError(data.detail || "Erreur lors de la réinitialisation");
      }
    } catch (err) {
      setError("Erreur lors de la réinitialisation. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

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
        <div style={{ fontSize: 22, fontWeight: 800 }}>Nouveau mot de passe</div>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12, marginTop: 14 }}>
          {error && <div style={{ border: "1px solid red", padding: 10 }}>{error}</div>}

          <PasswordInput
            value={formData.newPassword}
            onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
            placeholder="Nouveau mot de passe"
            required
            disabled={loading}
            autoComplete="new-password"
          />

          <PasswordInput
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            placeholder="Confirmer mot de passe"
            required
            disabled={loading}
            autoComplete="new-password"
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              borderRadius: 12,
              padding: 12,
              background: "rgba(110,168,255,.15)",
              border: "1px solid rgba(110,168,255,.35)",
              color: "white",
              fontWeight: 800,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Réinitialisation..." : "Réinitialiser"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;