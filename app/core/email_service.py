import random
import smtplib
from datetime import datetime, timedelta
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

from app.core.config import settings

# Stockage temporaire des OTP en mémoire
otp_storage: dict[str, dict] = {}


def generate_otp() -> str:
    # code 6 chiffres
    return str(random.randint(100000, 999999))


def store_otp(key: str, otp: str, expiry_minutes: int = 10):
    # stockage OTP avec clé (email) et expiration
    expiry = datetime.now() + timedelta(minutes=expiry_minutes)
    otp_storage[key] = {"otp": otp, "expiry": expiry}
    print(f"OTP généré pour {key} : {otp}")


def verify_otp(key: str, otp_code: str) -> bool:
    # vérification OTP
    if key not in otp_storage:
        print(f"Aucun OTP trouvé pour {key}")
        return False

    stored = otp_storage[key]

    # expiré => supprimer
    if datetime.now() > stored["expiry"]:
        del otp_storage[key]
        print(f"OTP expiré pour {key}")
        return False

    # comparer
    if stored["otp"] == otp_code:
        print(f"OTP correct pour {key}")
        return True

    print(f"OTP incorrect pour {key}")
    return False


def _send_html_email(to_email: str, subject: str, html: str) -> bool:
    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = settings.MAIL_USERNAME
        msg["To"] = to_email

        msg.attach(MIMEText(html, "html"))

        mail_server = getattr(settings, "MAIL_SERVER", "smtp.gmail.com")
        mail_port = getattr(settings, "MAIL_PORT", 587)

        with smtplib.SMTP(mail_server, mail_port) as server:
            server.starttls()
            server.login(settings.MAIL_USERNAME, settings.MAIL_PASSWORD)
            server.sendmail(settings.MAIL_USERNAME, to_email, msg.as_string())

        print(f"✅ Email envoyé avec succès à {to_email}")
        return True

    except Exception as e:
        print(f"❌ Erreur envoi email: {e}")
        return False


# envoyer email OTP
def send_otp_email(to_email: str, otp: str) -> bool:
    subject = "Code de réinitialisation de mot de passe - MZ Logistic"

    html = f"""
    <html>
      <body style="font-family: Arial, sans-serif; padding: 20px; background: #f0f0f0;">
        <div style="max-width: 500px; margin: 0 auto; background: white;
                    padding: 30px; border-radius: 10px;">
          <h2 style="text-align:center;">🔐 MZ Logistic</h2>
          <p>Votre code de vérification est :</p>
          <div style="background:#007bff;color:white;font-size:32px;
                      text-align:center;padding:20px;border-radius:8px;
                      letter-spacing:8px;">
            {otp}
          </div>
          <p>Ce code expire dans 10 minutes.</p>
        </div>
      </body>
    </html>
    """

    return _send_html_email(to_email, subject, html)


# Fonction principale appelée par l'API (Forgot Password)
def send_password_reset_otp(email: str) -> str:
    otp = generate_otp()
    store_otp(email, otp)
    send_otp_email(email, otp)
    return otp


# ✅ NOUVEAU : email quand l'admin approuve le compte expéditeur
def send_shipper_approved_email(to_email: str, full_name: str | None = None) -> bool:
    subject = "Compte approuvé - MZ Logistic"

    display_name = full_name.strip() if full_name else ""
    hello = f"Bonjour {display_name}," if display_name else "Bonjour,"

    html = f"""
    <html>
      <body style="font-family: Arial, sans-serif; padding: 20px; background: #f0f0f0;">
        <div style="max-width: 500px; margin: 0 auto; background: white;
                    padding: 30px; border-radius: 10px;">
          <h2 style="text-align:center;">✅ MZ Logistic</h2>
          <p>{hello}</p>
          <p>
            Votre compte expéditeur a été <strong>approuvé</strong> par l’administrateur.
          </p>
          <p>
            Vous pouvez maintenant vous connecter à votre espace expéditeur.
          </p>
          <div style="margin-top:18px; padding:14px; background:#f7f9ff; border-radius:8px;">
            <div style="font-size: 13px; color:#334;">
              Si vous n'êtes pas à l'origine de cette inscription, ignorez cet email.
            </div>
          </div>
          <p style="margin-top:18px;">Cordialement,<br/>MZ Logistic</p>
        </div>
      </body>
    </html>
    """

    return _send_html_email(to_email, subject, html)