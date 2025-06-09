import numpy as np
from dataclasses import dataclass
from typing import Literal

@dataclass
class MonteCarloInput:
    S: float  # Spot price
    K: float  # Strike price
    T: float  # Time to maturity (years)
    r: float  # Risk-free rate
    sigma: float  # Volatility
    M: int    # Number of simulations
    q: float = 0.0  # Dividend yield (annual)

    def __post_init__(self):
        if self.S <= 0:
            raise ValueError("Stock price must be positive")
        if self.K <= 0:
            raise ValueError("Strike price must be positive")
        if self.T < 0:
            raise ValueError("Time to maturity must be non-negative")
        if self.sigma < 0:
            raise ValueError("Volatility must be non-negative")
        if self.r < 0:
            raise ValueError("Risk-free rate must be non-negative")
        if self.q < 0:
            raise ValueError("Dividend yield must be non-negative")
        if self.M <= 0:
            raise ValueError("Number of simulations M must be positive")

class MonteCarlo:
    @staticmethod
    def price_option(params: MonteCarloInput, option_type: Literal['call', 'put']) -> float:
        """
        Price a European option using Monte Carlo simulation (Black-Scholes model).
        """
        S, K, T, r, sigma, M, q = params.S, params.K, params.T, params.r, params.sigma, params.M, params.q
        # Simulate M terminal prices under risk-neutral measure
        Z = np.random.randn(M)
        ST = S * np.exp((r - q - 0.5 * sigma ** 2) * T + sigma * np.sqrt(T) * Z)
        if option_type == 'call':
            payoffs = np.maximum(ST - K, 0)
        else:
            payoffs = np.maximum(K - ST, 0)
        price = np.exp(-r * T) * np.mean(payoffs)
        return float(price) 