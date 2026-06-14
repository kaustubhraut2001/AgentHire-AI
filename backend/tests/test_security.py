import pytest
from utils.security import hash_password, verify_password, create_access_token, decode_access_token


def test_password_hashing():
    password = "MySecurePassword123"
    hashed = hash_password(password)
    assert hashed != password
    assert verify_password(password, hashed)


def test_wrong_password_fails():
    hashed = hash_password("correct_password")
    assert not verify_password("wrong_password", hashed)


def test_jwt_create_and_decode():
    data = {"sub": "user-123", "email": "test@example.com"}
    token = create_access_token(data)
    assert token is not None
    decoded = decode_access_token(token)
    assert decoded["sub"] == "user-123"
    assert decoded["email"] == "test@example.com"


def test_invalid_token_returns_none():
    result = decode_access_token("invalid.token.here")
    assert result is None
