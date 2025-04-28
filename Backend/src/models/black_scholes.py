import numpy as np
from scipy.stats import norm
from dataclasses import dataclass
from typing import Literal

@dataclass
class BlackScholesInput:
    """Black-Scholes model input parameters"""
    S: float  # Current stock price
    K: float  # Strike price
    T: float  # Time to maturity (in years)
    r: float  # Risk-free interest rate (annual)
    sigma: float  # Volatility (annual)
    q: float = 0.0  # Dividend yield (annual)

class BlackScholes:
    """Black-Scholes option pricing model implementation"""
    
    @staticmethod
    def calculate_d1(params: BlackScholesInput) -> float:
        """Calculate d1 parameter for Black-Scholes formula"""
        return (np.log(params.S / params.K) + 
                (params.r - params.q + 0.5 * params.sigma ** 2) * params.T) / \
               (params.sigma * np.sqrt(params.T))

    @staticmethod
    def calculate_d2(d1: float, sigma: float, T: float) -> float:
        """Calculate d2 parameter for Black-Scholes formula"""
        return d1 - sigma * np.sqrt(T)

    @staticmethod
    def price_call(params: BlackScholesInput) -> float:
        """
        Calculate call option price using Black-Scholes formula
        
        The formula for a call option is:
        C = S * e^(-q*T) * N(d1) - K * e^(-r*T) * N(d2)
        """
        if params.T <= 0:
            return max(0, params.S - params.K)
            
        d1 = BlackScholes.calculate_d1(params)
        d2 = BlackScholes.calculate_d2(d1, params.sigma, params.T)
        
        return (params.S * np.exp(-params.q * params.T) * norm.cdf(d1) - 
                params.K * np.exp(-params.r * params.T) * norm.cdf(d2))

    @staticmethod
    def price_put(params: BlackScholesInput) -> float:
        """
        Calculate put option price using Black-Scholes formula
        
        The formula for a put option is:
        P = K * e^(-r*T) * N(-d2) - S * e^(-q*T) * N(-d1)
        """
        if params.T <= 0:
            return max(0, params.K - params.S)
            
        d1 = BlackScholes.calculate_d1(params)
        d2 = BlackScholes.calculate_d2(d1, params.sigma, params.T)
        
        return (params.K * np.exp(-params.r * params.T) * norm.cdf(-d2) - 
                params.S * np.exp(-params.q * params.T) * norm.cdf(-d1))

    @staticmethod
    def calculate_greeks(params: BlackScholesInput, option_type: Literal['call', 'put']) -> dict:
        """Calculate option Greeks"""
        d1 = BlackScholes.calculate_d1(params)
        d2 = BlackScholes.calculate_d2(d1, params.sigma, params.T)
        
        # Common calculations
        sqrt_T = np.sqrt(params.T)
        exp_qT = np.exp(-params.q * params.T)
        exp_rT = np.exp(-params.r * params.T)
        n_d1 = norm.pdf(d1)
        
        if option_type == 'call':
            delta = exp_qT * norm.cdf(d1)
            theta = (-params.S * params.sigma * exp_qT * n_d1 / (2 * sqrt_T) -
                    params.r * params.K * exp_rT * norm.cdf(d2) +
                    params.q * params.S * exp_qT * norm.cdf(d1))
        else:  # put
            delta = -exp_qT * norm.cdf(-d1)
            theta = (-params.S * params.sigma * exp_qT * n_d1 / (2 * sqrt_T) +
                    params.r * params.K * exp_rT * norm.cdf(-d2) -
                    params.q * params.S * exp_qT * norm.cdf(-d1))

        gamma = exp_qT * n_d1 / (params.S * params.sigma * sqrt_T)
        vega = params.S * exp_qT * n_d1 * sqrt_T
        rho = params.K * params.T * exp_rT * (
            norm.cdf(d2) if option_type == 'call' else -norm.cdf(-d2)
        )

        return {
            'delta': delta,
            'gamma': gamma,
            'theta': theta,
            'vega': vega,
            'rho': rho
        } 