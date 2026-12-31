from uuid import uuid4
from fastapi.testclient import TestClient

from main import app
from app.core.database import SessionLocal
from app.models.user import User

client = TestClient(app)


def _delete_users(emails: list[str]) -> None:
    db = SessionLocal()
    try:
        db.query(User).filter(User.email.in_(emails)).delete(synchronize_session=False)
        db.commit()
    finally:
        db.close()


def _create_and_login_user(email: str, password: str = "securePassword123") -> str:
    client.post(
        "/api/auth/register",
        json={
            "full_name": "Іван Тестовий",
            "email": email,
            "password": password,
            "training_consent": False,
        },
    )
    login_res = client.post(
        "/api/auth/login",
        json={"email": email, "password": password}
    )
    return login_res.json()["access_token"]


def test_get_profile_unauthorized():
    res = client.get("/api/users/me")
    assert res.status_code == 401


def test_get_profile_success():
    email = f"me_{uuid4().hex}@example.com"
    token = _create_and_login_user(email)
    try:
        res = client.get("/api/users/me", headers={"Authorization": f"Bearer {token}"})
        assert res.status_code == 200
        data = res.json()
        assert data["email"] == email
        assert data["full_name"] == "Іван Тестовий"
        assert data["role"] == "citizen"
        assert data["training_consent"] is False
    finally:
        _delete_users([email])


def test_update_profile_persists_in_database():
    old_email = f"old_{uuid4().hex}@example.com"
    new_email = f"new_{uuid4().hex}@example.com"
    token = _create_and_login_user(old_email)
    try:
        res = client.patch(
            "/api/users/me",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "full_name": "Іван Оновлений",
                "email": new_email,
                "training_consent": True,
            },
        )
        assert res.status_code == 200
        data = res.json()
        assert data["full_name"] == "Іван Оновлений"
        assert data["email"] == new_email
        assert data["training_consent"] is True

        db = SessionLocal()
        try:
            db_user = db.query(User).filter(User.email == new_email).first()
            assert db_user is not None
            assert db_user.full_name == "Іван Оновлений"
            assert db_user.training_consent is True
        finally:
            db.close()
    finally:
        _delete_users([old_email, new_email])


def test_update_profile_empty_payload():
    email = f"empty_{uuid4().hex}@example.com"
    token = _create_and_login_user(email)
    try:
        res = client.patch(
            "/api/users/me",
            headers={"Authorization": f"Bearer {token}"},
            json={},
        )
        assert res.status_code == 200
        data = res.json()
        assert data["full_name"] == "Іван Тестовий"
        assert data["email"] == email
        assert data["training_consent"] is False
    finally:
        _delete_users([email])


def test_update_profile_invalid_email_format():
    email = f"invalid_mail_{uuid4().hex}@example.com"
    token = _create_and_login_user(email)
    try:
        res = client.patch(
            "/api/users/me",
            headers={"Authorization": f"Bearer {token}"},
            json={"email": "not-an-email"},
        )
        assert res.status_code == 422
    finally:
        _delete_users([email])


def test_update_profile_duplicate_email():
    email_one = f"one_{uuid4().hex}@example.com"
    email_two = f"two_{uuid4().hex}@example.com"
    token_one = _create_and_login_user(email_one)
    _create_and_login_user(email_two)
    try:
        res = client.patch(
            "/api/users/me",
            headers={"Authorization": f"Bearer {token_one}"},
            json={"email": email_two},
        )
        assert res.status_code == 409
    finally:
        _delete_users([email_one, email_two])


def test_update_password_wrong_current():
    email = f"wrong_curr_{uuid4().hex}@example.com"
    token = _create_and_login_user(email, "correctPassword123")
    try:
        res = client.patch(
            "/api/users/me",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "current_password": "wrongPassword999",
                "new_password": "newValidPassword123",
            },
        )
        assert res.status_code == 400
    finally:
        _delete_users([email])


def test_update_password_missing_current():
    email = f"no_curr_{uuid4().hex}@example.com"
    token = _create_and_login_user(email, "correctPassword123")
    try:
        res = client.patch(
            "/api/users/me",
            headers={"Authorization": f"Bearer {token}"},
            json={"new_password": "newValidPassword123"},
        )
        assert res.status_code == 400
    finally:
        _delete_users([email])


def test_update_password_empty_and_too_short():
    email = f"short_pwd_{uuid4().hex}@example.com"
    token = _create_and_login_user(email, "correctPassword123")
    try:
        res_empty = client.patch(
            "/api/users/me",
            headers={"Authorization": f"Bearer {token}"},
            json={"current_password": "correctPassword123", "new_password": ""},
        )
        assert res_empty.status_code == 422

        res_short = client.patch(
            "/api/users/me",
            headers={"Authorization": f"Bearer {token}"},
            json={"current_password": "correctPassword123", "new_password": "1234567"},
        )
        assert res_short.status_code == 422
    finally:
        _delete_users([email])


def test_update_password_over_72_bytes_cyrillic():
    email = f"utf8_pwd_{uuid4().hex}@example.com"
    token = _create_and_login_user(email, "correctPassword123")
    try:
        res = client.patch(
            "/api/users/me",
            headers={"Authorization": f"Bearer {token}"},
            json={"current_password": "correctPassword123", "new_password": "я" * 40},
        )
        assert res.status_code == 422
    finally:
        _delete_users([email])


def test_update_password_success_and_login_verification():
    email = f"pwd_ok_{uuid4().hex}@example.com"
    old_pwd = "oldPassword123"
    new_pwd = "newPassword456"
    token = _create_and_login_user(email, old_pwd)
    try:
        res = client.patch(
            "/api/users/me",
            headers={"Authorization": f"Bearer {token}"},
            json={"current_password": old_pwd, "new_password": new_pwd},
        )
        assert res.status_code == 200

        old_login = client.post("/api/auth/login", json={"email": email, "password": old_pwd})
        assert old_login.status_code == 401

        new_login = client.post("/api/auth/login", json={"email": email, "password": new_pwd})
        assert new_login.status_code == 200
    finally:
        _delete_users([email])