import math
import numpy as np
from scipy.stats import norm
from typing import Literal

class BlackScholesInput:
    def __init__(
        self,
        S: float,  # Underlying price
        K: float,  # Strike price
        T: float,  # Time to maturity
        r: float,  # Risk-free rate
        sigma: float,  # Volatility
        q: float = 0.0  # Dividend yield
    ):
        self.S = S
        self.K = K
        self.T = T
        self.r = r
        self.sigma = sigma
        self.q = q

def calculate_option_price(
    underlying_price: float,
    strike_price: float,
    maturity: float,
    risk_free_rate: float,
    volatility: float,
    option_type: Literal["call", "put"]
) -> dict:
    """
    Calculate option price and Greeks using Black-Scholes model
    """
    # Create input parameters object
    params = BlackScholesInput(
        S=underlying_price,
        K=strike_price,
        T=maturity,
        r=risk_free_rate,
        sigma=volatility
    )
    
    # Calculate d1 and d2
    if params.T <= 0:
        # Handle expiration
        intrinsic = max(0, params.S - params.K) if option_type == "call" else max(0, params.K - params.S)
        return {
            "price": intrinsic,
            "delta": 1.0 if params.S > params.K else 0.0,
            "gamma": 0.0,
            "theta": 0.0,
            "vega": 0.0,
            "rho": 0.0
        }
    
    d1 = (np.log(params.S / params.K) + (params.r + 0.5 * params.sigma**2) * params.T) / (params.sigma * np.sqrt(params.T))
    d2 = d1 - params.sigma * np.sqrt(params.T)
    
    # Calculate option price
    if option_type == "call":
        price = params.S * norm.cdf(d1) - params.K * np.exp(-params.r * params.T) * norm.cdf(d2)
        delta = norm.cdf(d1)
        rho = params.K * params.T * np.exp(-params.r * params.T) * norm.cdf(d2)
    else:  # put
        price = params.K * np.exp(-params.r * params.T) * norm.cdf(-d2) - params.S * norm.cdf(-d1)
        delta = -norm.cdf(-d1)
        rho = -params.K * params.T * np.exp(-params.r * params.T) * norm.cdf(-d2)
    
    # Calculate common Greeks
    gamma = norm.pdf(d1) / (params.S * params.sigma * np.sqrt(params.T))
    vega = params.S * np.sqrt(params.T) * norm.pdf(d1)
    
    # Calculate theta
    if option_type == "call":
        theta = (-params.S * norm.pdf(d1) * params.sigma / (2 * np.sqrt(params.T)) 
                - params.r * params.K * np.exp(-params.r * params.T) * norm.cdf(d2))
    else:
        theta = (-params.S * norm.pdf(d1) * params.sigma / (2 * np.sqrt(params.T)) 
                + params.r * params.K * np.exp(-params.r * params.T) * norm.cdf(-d2))
    
    return {
        "price": float(price),
        "delta": float(delta),
        "gamma": float(gamma),
        "theta": float(theta),
        "vega": float(vega),
        "rho": float(rho)
    }

def calculate_implied_volatility(
    option_price: float,
    underlying_price: float,
    strike_price: float,
    maturity: float,
    risk_free_rate: float,
    option_type: Literal["call", "put"]
) -> float:
    """
    Calculate implied volatility using Newton-Raphson method
    """
    MAX_ITERATIONS = 100
    PRECISION = 1.0e-5
    
    # Initial guess for volatility
    sigma = 0.5
    
    for i in range(MAX_ITERATIONS):
        price = calculate_option_price(
            underlying_price,
            strike_price,
            maturity,
            risk_free_rate,
            sigma,
            option_type
        )["price"]
        
        vega = calculate_option_price(
            underlying_price,
            strike_price,
            maturity,
            risk_free_rate,
            sigma,
            option_type
        )["vega"]
        
        diff = price - option_price
        
        if abs(diff) < PRECISION:
            return sigma
        
        # Update volatility estimate
        sigma = sigma - diff / vega
        
        # Ensure volatility stays within reasonable bounds
        if sigma <= 0.0001:
            sigma = 0.0001
        elif sigma > 1:
            sigma = 1
    
    raise ValueError("Implied volatility calculation did not converge")

def calculate_greeks(
    underlying_price: float,
    strike_price: float,
    maturity: float,
    risk_free_rate: float,
    volatility: float,
    option_type: Literal["call", "put"]
) -> dict:
    """
    Calculate option Greeks
    TODO: Implement precise calculation for each Greek
    TODO: Add numerical methods
    TODO: Add sensitivity analysis
    """
    # Temporary return fixed values
    return {
        "delta": 0.5,
        "gamma": 0.1,
        "theta": -0.2,
        "vega": 0.3,
        "rho": 0.4
    } 