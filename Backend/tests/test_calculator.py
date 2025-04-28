import pytest
from fastapi import status
from sqlalchemy.orm import Session

def get_auth_token(client, test_user, db_session):
    """
    Helper function to get authentication token
    """
    client.post("/auth/register", json=test_user)
    response = client.post(
        "/auth/token",
        data={
            "username": test_user["email"],
            "password": test_user["password"]
        }
    )
    return response.json()["access_token"]

def test_calculate_option(client, test_user, db_session):
    """
    Test option price calculation
    """
    token = get_auth_token(client, test_user, db_session)
    
    response = client.post(
        "/calculator/option",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "underlying_price": 100.0,
            "strike_price": 100.0,
            "maturity": 1.0,
            "risk_free_rate": 0.05,
            "volatility": 0.2,
            "option_type": "call",
            "currency": "USD"
        }
    )
    
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "price" in data
    assert "delta" in data
    assert "gamma" in data
    assert "theta" in data
    assert "vega" in data
    assert "rho" in data
    assert data["currency"] == "USD"

def test_calculate_implied_volatility(client, test_user, db_session):
    """
    Test implied volatility calculation
    """
    token = get_auth_token(client, test_user, db_session)
    
    response = client.post(
        "/calculator/implied-volatility",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "option_price": 10.0,
            "underlying_price": 100.0,
            "strike_price": 100.0,
            "maturity": 1.0,
            "risk_free_rate": 0.05,
            "option_type": "call"
        }
    )
    
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "implied_volatility" in data

def test_unauthorized_access(client, db_session):
    """
    Test unauthorized access to calculator endpoints
    """
    # Try to access without token
    response = client.post(
        "/calculator/option",
        json={
            "underlying_price": 100.0,
            "strike_price": 100.0,
            "maturity": 1.0,
            "risk_free_rate": 0.05,
            "volatility": 0.2,
            "option_type": "call",
            "currency": "USD"
        }
    )
    assert response.status_code == status.HTTP_401_UNAUTHORIZED 