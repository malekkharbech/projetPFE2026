import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import '../App.css';
// page pour vérifier le code OTP entré par l'utilisateur

const VerifyOTP = () => {
    const [searchParams] = useSearchParams(); //cette route pour lire le paramètre d'URL "email" 
    const email = searchParams.get("email");  //  récupérer email depuis les paramètres d'URL
    const navigate = useNavigate();

    const [otpCode, setOtpCode] = useState(''); // code OTP entré par l'utilisateur
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try { // envoyer email + code OTP pour vérification
            const response = await fetch('http://127.0.0.1:8000/auth/verify-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    email: email,        
                    otp_code: otpCode 
                }),
            });

            const data = await response.json();

            if (response.ok) {
                navigate(`/reset-password?email=${encodeURIComponent(email)}&otp=${otpCode}`); //encoder le test et email pour envoyer vers la page de réinitialisation
            } else {
                setError(data.detail || 'Code OTP invalide ou expiré.');
            }
        } catch (err) {
            setError('Une erreur est survenue. Veuillez réessayer.');
        } finally {
            setLoading(false);
        }
    };
    return (
  <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
    <div style={{
      width: "min(520px, 92vw)",
      background: "rgba(15,23,51,.85)",
      border: "1px solid rgba(255,255,255,.08)",
      borderRadius: 16,
      padding: 18,
    }}>
      
      <div style={{ fontSize: 22, fontWeight: 800 }}>Vérification OTP</div>
      <div style={{ opacity: 0.75, fontSize: 13 }}>
        Code envoyé à {email}
      </div>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12, marginTop: 14 }}>
        {error && <div style={{ border: "1px solid red", padding: 10 }}>{error}</div>}

        <input
          value={otpCode}
          onChange={(e) => setOtpCode(e.target.value)}
          placeholder="123456"
          maxLength={6}
          required
          style={{
            width: "100%",
            borderRadius: 12,
            padding: 12,
            background: "rgba(255,255,255,.04)",
            color: "white",
            border: "1px solid rgba(255,255,255,.10)",
          }}
        />

        <button style={{
          borderRadius: 12,
          padding: 12,
          background: "rgba(110,168,255,.15)",
          border: "1px solid rgba(110,168,255,.35)",
          color: "white",
          fontWeight: 800
        }}>
          Vérifier
        </button>
      </form>
    </div>
  </div>
);
/*
    return (
        <div className="authWrap">
            <div className="authCard">
                <div className="authHeader">Vérification OTP</div>
                <p className="subtitle">
                    Entrez le code à 6 chiffres envoyé à <strong>{email}</strong>
                </p>

                <form onSubmit={handleSubmit} className="authForm">
                    {error && <div className="alert alert-error">{error}</div>}

                    <div className="formGroup">
                        <label htmlFor="otpCode">Code OTP</label>
                        <input
                            type="text"
                            id="otpCode"
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            placeholder="123456"
                            maxLength={6}
                            required
                            disabled={loading}
                        />
                    </div>

                    <button type="submit" className="btn" disabled={loading}>
                        {loading ? 'Vérification...' : 'Vérifier le code'}
                    </button>
                </form>

                <div className="auth-links">
                    <a href="/forgot-password">← Renvoyer le code</a>
                </div>
            </div>
        </div>
    );*/
};

export default VerifyOTP;
