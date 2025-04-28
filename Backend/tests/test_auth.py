import pytest
from fastapi import status
from sqlalchemy.orm import Session

from src.models.user import User

def test_register_user(client, test_user, db_session):
    """
    Test user registration
    """
    response = client.post(
        "/auth/register",
        json=test_user
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["email"] == test_user["email"]
    assert data["username"] == test_user["username"]
    assert "id" in data
    assert "is_active" in data

    # Verify user was created in database
    db_user = db_session.query(User).filter(User.email == test_user["email"]).first()
    assert db_user is not None
    assert db_user.username == test_user["username"]
    assert db_user.password == test_user["password"]

def test_register_duplicate_user(client, test_user, db_session):
    """
    Test registering duplicate user
    """
    # First registration
    client.post("/auth/register", json=test_user)
    
    # Second registration with same email
    response = client.post(
        "/auth/register",
        json=test_user
    )
    assert response.status_code == status.HTTP_400_BAD_REQUEST

def test_login_user(client, test_user, db_session):
    """
    Test user login
    """
    # Register user first
    client.post("/auth/register", json=test_user)
    
    # Login
    response = client.post(
        "/auth/token",
        data={
            "username": test_user["email"],
            "password": test_user["password"]
        }
    )
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

def test_login_invalid_credentials(client, test_user, db_session):
    """
    Test login with invalid credentials
    """
    # Register user
    client.post("/auth/register", json=test_user)
    
    # Login with wrong password
    response = client.post(
        "/auth/token",
        data={
            "username": test_user["email"],
            "password": "wrongpassword"
        }
    )
    assert response.status_code == status.HTTP_401_UNAUTHORIZED 