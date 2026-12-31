from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    verify_password,
)
from app.models.user import User, UserRole
from app.schemas.user import (
    TokenResponse,
    UserLoginRequest,
    UserRegisterRequest,
    UserResponse,
)


router = APIRouter(prefix="/api/auth", tags=["Authentication"]) 


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user_data: UserRegisterRequest, db: Session = Depends(get_db)):
    # 1. Перевірка на дублікат пошти (Acceptance Criteria 5)
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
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


@router.post("/login", response_model=TokenResponse)
def login_user(credentials: UserLoginRequest, db: Session = Depends(get_db)):
    # 1. Шукаємо користувача за email
    user = db.query(User).filter(User.email == credentials.email).first()

    # 2. Перевіряємо: чи юзер існує, чи пароль <= 72 байти, і чи збігається хеш
    is_password_too_long = len(credentials.password.encode("utf-8")) > 72
    if not user or is_password_too_long or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Невірна електронна пошта або пароль",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # 3. Перетворюємо UUID і Enum у звичайні рядки (JSON не знає тип UUID)
    user_id_str = str(user.id)
    role_str = user.role.value

    # 4. Генеруємо пару токенів (у payload лежать user_id та role)
    access_token = create_access_token(user_id=user_id_str, role=role_str)
    refresh_token = create_refresh_token(user_id=user_id_str, role=role_str)

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
    )