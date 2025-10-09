from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Annotated, Literal, Optional, List
from pydantic import BaseModel, ConfigDict
import time
from concurrent.futures import ThreadPoolExecutor
import json

from ..database.database import get_db
from ..models.user import User
from ..schemas.user import TokenData
from ..utils.security import oauth2_scheme
from ..api.auth import get_current_user
from ..models.black_scholes import BlackScholes, BlackScholesInput
from ..models.binomial import Binomial, BinomialInput
from ..models.monte_carlo import MonteCarlo, MonteCarloInput
from ..models.black_scholes_batch import batch_black_scholes
from ..models.binomial_batch import batch_binomial
from ..models.monte_carlo_batch import batch_monte_carlo
from ..models.allmodels_batch import batch_all_models
from ..models.simulation_history import SimulationHistory
from ..models.underlying import Underlying
from sqlalchemy import text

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
    pricing_model: Literal["BlackScholes", "Binomial", "MonteCarlo", "All"]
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

class BatchOptionInput(BaseModel):
    batch: list
    pricing_model: Literal["BlackScholes", "Binomial", "MonteCarlo", "All"]

class SimulationHistoryCreate(BaseModel):
    model_type: str
    input_params: dict
    result: dict
    label: Optional[str] = None

class SimulationHistoryOut(BaseModel):
    id: int
    created_at: str
    model_type: str
    input_params: dict
    result: dict
    label: Optional[str]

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
        return {
            "price": price,
            "delta": greeks["delta"] if greeks else None,
            "gamma": greeks["gamma"] if greeks else None,
            "theta": greeks["theta"] if greeks else None,
            "vega": greeks["vega"] if greeks else None,
            "rho": greeks["rho"] if greeks else None,
            "currency": input_data.currency
        }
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
        return {
            "price": price,
            "delta": greeks["delta"] if greeks else None,
            "gamma": greeks["gamma"] if greeks else None,
            "theta": greeks["theta"] if greeks else None,
            "vega": greeks["vega"] if greeks else None,
            "rho": greeks["rho"] if greeks else None,
            "currency": input_data.currency
        }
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
        return {
            "price": price,
            "delta": greeks["delta"] if greeks else None,
            "gamma": greeks["gamma"] if greeks else None,
            "theta": greeks["theta"] if greeks else None,
            "vega": greeks["vega"] if greeks else None,
            "rho": greeks["rho"] if greeks else None,
            "currency": input_data.currency
        }
    elif input_data.pricing_model == "All":
        # Calculate all three models in parallel and measure time
        results = {}
        errors = []
        def calc_bs():
            t0 = time.perf_counter()
            bs_params = BlackScholesInput(
                S=input_data.underlying_price,
                K=input_data.strike_price,
                T=input_data.maturity,
                r=input_data.risk_free_rate,
                sigma=input_data.volatility,
                q=0.0
            )
            if input_data.option_type == "call":
                bs_price = BlackScholes.price_call(bs_params)
            else:
                bs_price = BlackScholes.price_put(bs_params)
            bs_greeks = BlackScholes.calculate_greeks(bs_params, input_data.option_type)
            t1 = time.perf_counter()
            return {
                "price": bs_price,
                "delta": bs_greeks["delta"],
                "gamma": bs_greeks["gamma"],
                "theta": bs_greeks["theta"],
                "vega": bs_greeks["vega"],
                "rho": bs_greeks["rho"],
                "currency": input_data.currency,
                "time": t1 - t0
            }
        def calc_binomial():
            if input_data.steps is None:
                raise HTTPException(status_code=400, detail="steps (N) is required for Binomial model")
            t2 = time.perf_counter()
            bin_params = BinomialInput(
                S=input_data.underlying_price,
                K=input_data.strike_price,
                T=input_data.maturity,
                r=input_data.risk_free_rate,
                sigma=input_data.volatility,
                N=input_data.steps,
                q=0.0
            )
            bin_price = Binomial.price_option(bin_params, input_data.option_type)
            t3 = time.perf_counter()
            return {
                "price": bin_price,
                "delta": None,
                "gamma": None,
                "theta": None,
                "vega": None,
                "rho": None,
                "currency": input_data.currency,
                "time": t3 - t2
            }
        def calc_mc():
            if input_data.nb_simulations is None:
                raise HTTPException(status_code=400, detail="nb_simulations (M) is required for MonteCarlo model")
            t4 = time.perf_counter()
            mc_params = MonteCarloInput(
                S=input_data.underlying_price,
                K=input_data.strike_price,
                T=input_data.maturity,
                r=input_data.risk_free_rate,
                sigma=input_data.volatility,
                M=input_data.nb_simulations,
                q=0.0
            )
            mc_price = MonteCarlo.price_option(mc_params, input_data.option_type)
            t5 = time.perf_counter()
            return {
                "price": mc_price,
                "delta": None,
                "gamma": None,
                "theta": None,
                "vega": None,
                "rho": None,
                "currency": input_data.currency,
                "time": t5 - t4
            }
        with ThreadPoolExecutor(max_workers=3) as executor:
            future_bs = executor.submit(calc_bs)
            future_bin = executor.submit(calc_binomial)
            future_mc = executor.submit(calc_mc)
            try:
                results["BlackScholes"] = future_bs.result()
                results["Binomial"] = future_bin.result()
                results["MonteCarlo"] = future_mc.result()
            except Exception as e:
                raise HTTPException(status_code=500, detail=f"Parallel pricing error: {str(e)}")
        return results
    else:
        raise HTTPException(status_code=400, detail="Unknown pricing model")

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

@router.post("/batch-option")
async def batch_calculate_option(
    input_data: BatchOptionInput,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    """
    Batch calculate option price for multiple rows
    """
    if input_data.pricing_model == "BlackScholes":
        results = batch_black_scholes(input_data.batch)
        return {"results": results}
    elif input_data.pricing_model == "Binomial":
        results = batch_binomial(input_data.batch)
        return {"results": results}
    elif input_data.pricing_model == "MonteCarlo":
        results = batch_monte_carlo(input_data.batch)
        return {"results": results}
    elif input_data.pricing_model == "All":
        results = batch_all_models(input_data.batch)
        return results
    else:
        raise HTTPException(status_code=400, detail="Invalid pricing model for batch calculation")

@router.post("/save-simulation", response_model=SimulationHistoryOut)
async def save_simulation(
    data: SimulationHistoryCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    sim = SimulationHistory(
        user_id=current_user.id,
        model_type=data.model_type,
        input_params=json.dumps(data.input_params),
        result=json.dumps(data.result),
        label=data.label
    )
    db.add(sim)
    db.commit()
    db.refresh(sim)
    return SimulationHistoryOut(
        id=sim.id,
        created_at=sim.created_at.isoformat(),
        model_type=sim.model_type,
        input_params=json.loads(sim.input_params),
        result=json.loads(sim.result),
        label=sim.label
    )

@router.get("/simulation-history", response_model=List[SimulationHistoryOut])
async def get_simulation_history(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    sims = db.query(SimulationHistory).filter_by(user_id=current_user.id).order_by(SimulationHistory.created_at.desc()).all()
    return [
        SimulationHistoryOut(
            id=sim.id,
            created_at=sim.created_at.isoformat(),
            model_type=sim.model_type,
            input_params=json.loads(sim.input_params),
            result=json.loads(sim.result),
            label=sim.label
        ) for sim in sims
    ]

@router.get("/all-simulation-history", response_model=List[SimulationHistoryOut])
async def get_all_simulation_history(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    # Get all simulation history regardless of user (for admin/demo purposes)
    sims = db.query(SimulationHistory).order_by(SimulationHistory.created_at.desc()).all()
    return [
        SimulationHistoryOut(
            id=sim.id,
            created_at=sim.created_at.isoformat(),
            model_type=sim.model_type,
            input_params=json.loads(sim.input_params),
            result=json.loads(sim.result),
            label=sim.label
        ) for sim in sims
    ]

@router.delete("/simulation-history/{sim_id}")
async def delete_simulation_history(
    sim_id: int,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    sim = db.query(SimulationHistory).filter_by(id=sim_id, user_id=current_user.id).first()
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")
    db.delete(sim)
    db.commit()
    return {"message": "Deleted"}

# Get all underlyings for dropdown from underlying_history table
@router.get("/calculator/underlyings")
async def get_underlyings(
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    # Query the underlying_history table directly
    result = db.execute(text("SELECT id, isin, ticker, name, price, currency FROM underlying_history ORDER BY name"))
    underlyings = result.fetchall()
    
    return [
        {
            "id": row.id,
            "isin": row.isin,
            "ticker": row.ticker,
            "name": row.name,
            "current_price": row.price,
            "currency": row.currency
        } for row in underlyings
    ]

# Get underlying by ISIN or name from underlying_history table
@router.get("/calculator/underlying/{identifier}")
async def get_underlying_by_identifier(
    identifier: str,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    # Try to find by ISIN first, then by name
    result = db.execute(text("SELECT id, isin, ticker, name, price, currency FROM underlying_history WHERE isin = :identifier"), 
                       {"identifier": identifier})
    underlying = result.fetchone()
    
    if not underlying:
        result = db.execute(text("SELECT id, isin, ticker, name, price, currency FROM underlying_history WHERE name = :identifier"), 
                           {"identifier": identifier})
        underlying = result.fetchone()
    
    if not underlying:
        raise HTTPException(status_code=404, detail="Underlying not found")
    
    return {
        "id": underlying.id,
        "isin": underlying.isin,
        "ticker": underlying.ticker,
        "name": underlying.name,
        "current_price": underlying.price,
        "currency": underlying.currency
    } 