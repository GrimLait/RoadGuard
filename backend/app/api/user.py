from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.security import hash_password, verify_password
from app.models.user import User
from app.schemas.user import UserResponse, UserUpdateRequest

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get("/me", response_model=UserResponse)
def get_my_profile(current_user: User = Depends(get_current_user)):
    return current_user


@router.patch("/me", response_model=UserResponse)
def update_my_profile(
    update_data: UserUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if update_data.email is not None and update_data.email != current_user.email:
        existing_user = db.query(User).filter(User.email == update_data.email).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Користувач із такою електронною поштою вже існує"
            )
        current_user.email = update_data.email

    if update_data.full_name is not None:
        current_user.full_name = update_data.full_name

    if update_data.training_consent is not None:
        current_user.training_consent = update_data.training_consent

    if update_data.new_password is not None:
        if not update_data.current_password:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Для зміни пароля необхідно вказати поточний пароль"
            )
        if not verify_password(update_data.current_password, current_user.password_hash):
            raise HTTPException(
                status_code = status.HTTP_400_BAD_REQUEST,
                detail="Невірний поточний пароль"
            )
        current_user.password_hash = hash_password(update_data.new_password)

    db.commit()
    db.refresh(current_user)

    return current_user