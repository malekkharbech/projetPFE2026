from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.api.deps import get_current_user
from app.core.security import hash_password, verify_password, create_access_token
from app.models.user import User
from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    TokenResponse,
    ForgotPasswordRequest,
    VerifyOTPRequest,
    ResetPasswordRequest,
    UpdateProfileRequest,   # ✅ AJOUT
)
from app.core.email_service import send_password_reset_otp, verify_otp

router = APIRouter()

# -----------------------
# ADMIN LOGIN
# POST /auth/login
# -----------------------
@router.post("/login", response_model=TokenResponse)
def admin_login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()

    if not user or user.role != "admin":
        raise HTTPException(status_code=401, detail="Email ou mot de passe invalide")

    if not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email ou mot de passe invalide")

    token = create_access_token({"sub": str(user.id), "role": user.role})
    return {"access_token": token, "token_type": "bearer"}


# -----------------------
# SHIPPER REGISTER
# POST /auth/shipper/register
# -----------------------
@router.post("/shipper/register")
def register_shipper(payload: RegisterRequest, db: Session = Depends(get_db)):
    # Supprimer espaces
    clean_phone = payload.phone.replace(" ", "")

    # Vérifier format tunisien: +216 + 8 chiffres
    import re
    if not re.match(r"^\+216\d{8}$", clean_phone):
        raise HTTPException(status_code=422, detail="Format téléphone invalide. Exemple: +21612345678")

    exists = db.query(User).filter(User.email == payload.email).first()
    if exists:
        raise HTTPException(status_code=400, detail="Email déjà utilisé")

    phone_exists = db.query(User).filter(User.phone == clean_phone).first()
    if phone_exists:
        raise HTTPException(status_code=400, detail="Téléphone déjà utilisé")

    u = User(
        name=payload.full_name,
        email=payload.email,
        phone=clean_phone,
        password_hash=hash_password(payload.password),
        role="shipper",
        is_approved=False,
        is_active=True,
    )

    db.add(u)
    db.commit()
    db.refresh(u)
    return {"ok": True, "message": "Inscription reçue. En attente de confirmation admin."}


# -----------------------
# SHIPPER LOGIN
# POST /auth/shipper/login
# -----------------------
@router.post("/shipper/login", response_model=TokenResponse)
def login_shipper(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()

    if not user or user.role != "shipper":
        raise HTTPException(status_code=401, detail="Email ou mot de passe invalide")

    if not user.is_approved:
        raise HTTPException(status_code=403, detail="Compte en attente de confirmation admin")

    if not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Email ou mot de passe invalide")

    token = create_access_token({"sub": str(user.id), "role": user.role})
    return {"access_token": token, "token_type": "bearer"}


# -----------------------
# FORGOT PASSWORD
# POST /auth/forgot-password
# -----------------------
@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user:
        return {"message": "Si cet email existe, un code a été envoyé"}

    send_password_reset_otp(user.email)
    return {"message": "Code envoyé à votre email"}


# -----------------------
# VERIFY OTP
# POST /auth/verify-otp
# -----------------------
@router.post("/verify-otp")
def verify_otp_code(payload: VerifyOTPRequest, db: Session = Depends(get_db)):
    if not verify_otp(payload.email, payload.otp_code):
        raise HTTPException(status_code=400, detail="Code OTP invalide ou expiré")
    return {"message": "Code OTP vérifié avec succès"}


# -----------------------
# RESET PASSWORD
# POST /auth/reset-password
# -----------------------
@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    if not verify_otp(payload.email, payload.otp_code):
        raise HTTPException(status_code=400, detail="Code OTP invalide ou expiré")

    user = db.query(User).filter(User.email == payload.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")

    user.password_hash = hash_password(payload.new_password)
    db.commit()

    from app.core.email_service import otp_storage
    if payload.email in otp_storage:
        del otp_storage[payload.email]

    return {"message": "Mot de passe réinitialisé avec succès"}


# -----------------------
# GET PROFIL
# GET /auth/me
# -----------------------
@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "phone": current_user.phone,
        "role": current_user.role,
        "is_active": current_user.is_active,
    }


# -----------------------
# UPDATE PROFIL
# PATCH /auth/me
# -----------------------
@router.patch("/me")
def update_me(
    payload: UpdateProfileRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if payload.email and payload.email != current_user.email:
        exists = db.query(User).filter(User.email == payload.email).first()
        if exists:
            raise HTTPException(status_code=400, detail="Email déjà utilisé")
        current_user.email = payload.email

    if payload.phone:
        clean_phone = payload.phone.replace(" ", "")
        if clean_phone != current_user.phone:
            phone_exists = db.query(User).filter(User.phone == clean_phone).first()
            if phone_exists:
                raise HTTPException(status_code=400, detail="Téléphone déjà utilisé")
        current_user.phone = clean_phone

    db.commit()
    db.refresh(current_user)

    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "phone": current_user.phone,
        "role": current_user.role,
        "is_active": current_user.is_active,
    }