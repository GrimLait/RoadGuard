from uuid import uuid4
from fastapi.testclient import TestClient

from main import app
from app.core.database import SessionLocal
from app.models.user import User

client = TestClient(app)


def _delete_user_by_email(email: str) -> None:
    db = SessionLocal()
    try:
        db.query(User).filter(User.email == email).delete()
        db.commit()
    finally:
        db.close()


def test_register_success():
    email = f"test_{uuid4().hex}@example.com"
    try:
        response = client.post(
            "/api/auth/register",
            json={
                "full_name": "Тестовий Користувач",
                "email": email,
                "password": "securePassword123",
                "training_consent": True,
            },
        )
        assert response.status_code == 201
        data = response.json()
        assert data["email"] == email
        assert data["role"] == "citizen"
        assert data["training_consent"] is True
        assert "password_hash" not in data
        assert "password" not in data
    finally:
        _delete_user_by_email(email)


def test_register_duplicate_email():
    email = f"dup_{uuid4().hex}@example.com"
    payload = {
        "full_name": "Тест Дублікат",
        "email": email,
        "password": "securePassword123",
        "training_consent": False,
    }
    try:
        first = client.post("/api/auth/register", json=payload)
        assert first.status_code == 201

        second = client.post("/api/auth/register", json=payload)
        assert second.status_code == 409
    finally:
        _delete_user_by_email(email)


def test_register_short_password():
    response = client.post(
        "/api/auth/register",
        json={
            "full_name": "Тест Короткий",
            "email": f"short_{uuid4().hex}@example.com",
            "password": "1234567",
            "training_consent": False,
        },
    )
    assert response.status_code == 422


def test_register_password_over_72_bytes_cyrillic():
    # 40 українських літер = 80 байтів у UTF-8 (ліміт bcrypt — 72 байти)
    response = client.post(
        "/api/auth/register",
        json={
            "full_name": "Тест Кирилиця",
            "email": f"utf8_{uuid4().hex}@example.com",
            "password": "я" * 40,
            "training_consent": False,
        },
    )
    assert response.status_code == 422