import numpy as np
from dataclasses import dataclass
from typing import Literal

@dataclass
class BinomialInput:
    S: float  # Spot price
    K: float  # Strike price
    T: float  # Time to maturity (years)
    r: float  # Risk-free rate
    sigma: float  # Volatility
    N: int    # Number of steps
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
        if self.N <= 0:
            raise ValueError("Number of steps N must be positive")

class Binomial:
    @staticmethod
    def price_option(params: BinomialInput, option_type: Literal['call', 'put']) -> float:
        """
        Price a European option using the CRR binomial tree model.
        Handles all edge cases (zero volatility, zero time, degenerate tree).
        """
        S, K, T, r, sigma, N, q = params.S, params.K, params.T, params.r, params.sigma, params.N, params.q
        # Immediate expiry: payoff is intrinsic value
        if T == 0:
            if option_type == 'call':
                return max(0, S - K)
            else:
                return max(0, K - S)
        # Zero volatility: European option price is discounted strike
        if sigma == 0:
            if option_type == 'call':
                return max(S - K * np.exp(-r * T), 0)
            else:
                return max(K * np.exp(-r * T) - S, 0)
        dt = T / N
        u = np.exp(sigma * np.sqrt(dt))
        d = 1 / u
        # Degenerate tree: fallback to discounted strike
        if abs(u - d) < 1e-12:
            if option_type == 'call':
                return max(S - K * np.exp(-r * T), 0)
            else:
                return max(K * np.exp(-r * T) - S, 0)
        p = (np.exp((r - q) * dt) - d) / (u - d)
        # Clamp p to [0,1] to avoid numerical issues
        p = min(max(p, 0), 1)
        disc = np.exp(-r * dt)
        # Terminal stock prices at maturity
        ST = np.array([S * (u ** j) * (d ** (N - j)) for j in range(N + 1)])
        if option_type == 'call':
            payoff = np.maximum(ST - K, 0)
        else:
            payoff = np.maximum(K - ST, 0)
        # Backward induction for European option
        for i in range(N, 0, -1):
            payoff = disc * (p * payoff[1:i+1] + (1 - p) * payoff[0:i])
        return float(payoff[0])

def assert_close(a: float, b: float, rel_tol: float = 0.01) -> bool:
    if a == b == 0:
        return True
    if max(abs(a), abs(b)) == 0:
        return False
    return abs(a - b) / max(abs(a), abs(b)) <= rel_tol 