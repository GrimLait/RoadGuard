from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import hash_password
from app.models.user import User, UserRole
from app.schemas.user import UserRegisterRequest, UserResponse


router = APIRouter(prefix="/api/auth", tags=["Authentication"]) 


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user_data: UserRegisterRequest, db: Session = Depends(get_db)):
    # 1. Перевірка на дублікат пошти (Acceptance Criteria 5)
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Користувач із такою електронною поштою вже існує"
        )

    # 2. Хешування пароля (Acceptance Criteria 2)
    hashed_pwd = hash_password(user_data.password)

    # 3. Створення запису з примусовою роллю CITIZEN (Безпека RBAC)
    new_user = User(
        full_name=user_data.full_name,
        email=user_data.email,
        password_hash=hashed_pwd,
        role=UserRole.CITIZEN,
        training_consent=user_data.training_consent
    )

    # 4. Збереження в базу даних
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user