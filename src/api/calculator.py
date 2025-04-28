from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Annotated, Literal
from pydantic import BaseModel, ConfigDict

from ..database.database import get_db
from ..models.user import User
from ..schemas.user import TokenData
from ..utils.security import oauth2_scheme
from ..utils.option_calculator import calculate_option_price, calculate_implied_volatility
from ..api.auth import get_current_user

router = APIRouter()

class OptionInput(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    underlying_price: float
    strike_price: float
    maturity: float
    risk_free_rate: float
    volatility: float
    option_type: Literal["call", "put"]
    currency: str

class ImpliedVolatilityInput(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    option_price: float
    underlying_price: float
    strike_price: float
    maturity: float
    risk_free_rate: float
    option_type: Literal["call", "put"]

@router.post("/option")
async def calculate_option(
    input_data: OptionInput,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    """
    Calculate option price and Greeks
    """
    # Calculate option price
    result = calculate_option_price(
        input_data.underlying_price,
        input_data.strike_price,
        input_data.maturity,
        input_data.risk_free_rate,
        input_data.volatility,
        input_data.option_type
    )
    
    return {
        "price": result["price"],
        "delta": result["delta"],
        "gamma": result["gamma"],
        "theta": result["theta"],
        "vega": result["vega"],
        "rho": result["rho"],
        "currency": input_data.currency
    }

@router.post("/implied-volatility")
async def calculate_implied_volatility_endpoint(
    input_data: ImpliedVolatilityInput,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    """
    Calculate implied volatility
    """
    # Calculate implied volatility
    implied_vol = calculate_implied_volatility(
        input_data.option_price,
        input_data.underlying_price,
        input_data.strike_price,
        input_data.maturity,
        input_data.risk_free_rate,
        input_data.option_type
    )
    
    return {
        "implied_volatility": implied_vol
    } 