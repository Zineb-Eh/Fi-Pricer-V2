from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Annotated, Literal
from pydantic import BaseModel, ConfigDict

from ..database.database import get_db
from ..models.user import User
from ..schemas.user import TokenData
from ..utils.security import oauth2_scheme
from ..api.auth import get_current_user
from ..models.black_scholes import BlackScholes, BlackScholesInput
from ..models.binomial import Binomial, BinomialInput
from ..models.monte_carlo import MonteCarlo, MonteCarloInput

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
    pricing_model: Literal["BlackScholes", "Binomial", "MonteCarlo"]
    steps: int | None = None  # Binomial only
    nb_simulations: int | None = None  # MonteCarlo only

class ImpliedVolatilityInput(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    option_price: float
    underlying_price: float
    strike_price: float
    maturity: float
    risk_free_rate: float
    option_type: Literal["call", "put"]

def calculate_implied_volatility(option_price, S, K, T, r, option_type, q=0.0):
    # 牛顿法求解隐含波动率
    from scipy.optimize import brentq
    def bs_price(sigma):
        params = BlackScholesInput(S=S, K=K, T=T, r=r, sigma=sigma, q=q)
        if option_type == "call":
            return BlackScholes.price_call(params)
        else:
            return BlackScholes.price_put(params)
    try:
        implied_vol = brentq(lambda sigma: bs_price(sigma) - option_price, 1e-6, 5.0, maxiter=100)
        return implied_vol
    except Exception:
        raise HTTPException(status_code=400, detail="Implied volatility calculation failed")

@router.post("/option")
async def calculate_option(
    input_data: OptionInput,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    """
    Calculate option price and Greeks
    """
    if input_data.pricing_model == "BlackScholes":
        params = BlackScholesInput(
            S=input_data.underlying_price,
            K=input_data.strike_price,
            T=input_data.maturity,
            r=input_data.risk_free_rate,
            sigma=input_data.volatility,
            q=0.0
        )
        if input_data.option_type == "call":
            price = BlackScholes.price_call(params)
        else:
            price = BlackScholes.price_put(params)
        greeks = BlackScholes.calculate_greeks(params, input_data.option_type)
    elif input_data.pricing_model == "Binomial":
        if input_data.steps is None:
            raise HTTPException(status_code=400, detail="steps (N) is required for Binomial model")
        params = BinomialInput(
            S=input_data.underlying_price,
            K=input_data.strike_price,
            T=input_data.maturity,
            r=input_data.risk_free_rate,
            sigma=input_data.volatility,
            N=input_data.steps,
            q=0.0
        )
        price = Binomial.price_option(params, input_data.option_type)
        greeks = None
    elif input_data.pricing_model == "MonteCarlo":
        if input_data.nb_simulations is None:
            raise HTTPException(status_code=400, detail="nb_simulations (M) is required for MonteCarlo model")
        params = MonteCarloInput(
            S=input_data.underlying_price,
            K=input_data.strike_price,
            T=input_data.maturity,
            r=input_data.risk_free_rate,
            sigma=input_data.volatility,
            M=input_data.nb_simulations,
            q=0.0
        )
        price = MonteCarlo.price_option(params, input_data.option_type)
        greeks = None
    else:
        raise HTTPException(status_code=400, detail="Unknown pricing model")
    return {
        "price": price,
        "delta": greeks["delta"] if greeks else None,
        "gamma": greeks["gamma"] if greeks else None,
        "theta": greeks["theta"] if greeks else None,
        "vega": greeks["vega"] if greeks else None,
        "rho": greeks["rho"] if greeks else None,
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