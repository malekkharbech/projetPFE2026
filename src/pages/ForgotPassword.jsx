import { useState } from "react";
import {  useNavigate } from "react-router-dom";
import '../App.css';
// page pour demander un code OTP en entrant l'email
const ForgotPassword = () => {
    const [email, setEmail] = useState(''); // email de l'utilisateur
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);// pour désactiver le formulaire pendant l'envoi
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => { //Empêche le reload de la page et gère l'envoi du formulaire
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');

        try {
            const response = await fetch('http://127.0.0.1:8000/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),  //  envoyer email
            });

            const data = await response.json();

            if (response.ok) {
                setMessage('Un code OTP a été envoyé à votre email.');
                setTimeout(() => {
                    navigate(`/verify-otp?email=${encodeURIComponent(email)}`);
                }, 1500);
            } else {
                setError(data.detail || 'Une erreur est survenue.');
            }
        } catch (err) {
            setError('Une erreur est survenue. Veuillez réessayer.');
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
      <div style={{ fontSize: 22, fontWeight: 800 }}>
        Mot de passe oublié
      </div>

      <div style={{ opacity: 0.75, fontSize: 13, marginTop: 4 }}>
        Entrez votre email pour recevoir un code OTP
      </div>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12, marginTop: 14 }}>
        {message && (
          <div style={{
            borderRadius: 12,
            border: "1px solid rgba(110,168,255,.35)",
            padding: "10px"
          }}>
            {message}
          </div>
        )}

        {error && (
          <div style={{
            borderRadius: 12,
            border: "1px solid rgba(255,92,119,.35)",
            padding: "10px"
          }}>
            {error}
          </div>
        )}

        <div>
          <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 6 }}>Email</div>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="votre@email.com"
            required
            disabled={loading}
            style={{
              width: "100%",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,.10)",
              background: "rgba(255,255,255,.04)",
              color: "white",
              padding: "12px"
            }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            borderRadius: 12,
            border: "1px solid rgba(110,168,255,.35)",
            background: "rgba(110,168,255,.15)",
            color: "white",
            padding: "12px",
            fontWeight: 800,
            cursor: "pointer"
          }}
        >
          {loading ? 'Envoi...' : 'Envoyer OTP'}
        </button>
      </form>
    </div>
  </div>
);

};

export default ForgotPassword;
