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

    def __post_init__(self):
        """Validate input parameters"""
        if self.S <= 0:
            raise ValueError("Stock price must be positive")
        if self.K <= 0:
            raise ValueError("Strike price must be positive")
        if self.T < 0:
            raise ValueError("Time to maturity must be non-negative")
        if self.sigma <= 0:
            raise ValueError("Volatility must be positive")
        if self.r < 0:
            raise ValueError("Risk-free rate must be non-negative")
        if self.q < 0:
            raise ValueError("Dividend yield must be non-negative")

class BlackScholes:
    """Black-Scholes option pricing model implementation"""
    
    @staticmethod
    def calculate_d1(params: BlackScholesInput) -> float:
        """Calculate d1 parameter for Black-Scholes formula"""
        if params.T == 0:
            return float('inf') if params.S > params.K else float('-inf')
        
        # 使用年化参数计算d1
        numerator = np.log(params.S / params.K) + (params.r - params.q + 0.5 * params.sigma**2) * params.T
        denominator = params.sigma * np.sqrt(params.T)
        return numerator / denominator

    @staticmethod
    def calculate_d2(params: BlackScholesInput, d1: float) -> float:
        """Calculate d2 parameter for Black-Scholes formula"""
        if params.T == 0:
            return d1
        return d1 - params.sigma * np.sqrt(params.T)

    @staticmethod
    def price_call(params: BlackScholesInput) -> float:
        """
        Calculate call option price using Black-Scholes formula with dividends
        
        The formula for a call option is:
        C = S * e^(-q*T) * N(d1) - K * e^(-r*T) * N(d2)
        """
        if params.T == 0:
            return max(0, params.S - params.K)
            
        # 计算d1和d2
        d1 = BlackScholes.calculate_d1(params)
        d2 = BlackScholes.calculate_d2(params, d1)
        
        # 计算期权价格
        first_term = params.S * np.exp(-params.q * params.T) * norm.cdf(d1)
        second_term = params.K * np.exp(-params.r * params.T) * norm.cdf(d2)
        
        return first_term - second_term

    @staticmethod
    def price_put(params: BlackScholesInput) -> float:
        """
        Calculate put option price using Black-Scholes formula with dividends
        
        The formula for a put option is:
        P = K * e^(-r*T) * N(-d2) - S * e^(-q*T) * N(-d1)
        """
        if params.T == 0:
            return max(0, params.K - params.S)
            
        # 计算d1和d2
        d1 = BlackScholes.calculate_d1(params)
        d2 = BlackScholes.calculate_d2(params, d1)
        
        # 计算期权价格
        first_term = params.K * np.exp(-params.r * params.T) * norm.cdf(-d2)
        second_term = params.S * np.exp(-params.q * params.T) * norm.cdf(-d1)
        
        return first_term - second_term

    @staticmethod
    def calculate_greeks(params: BlackScholesInput, option_type: Literal['call', 'put']) -> dict:
        """Calculate option Greeks"""
        if params.T == 0:
            delta = 1.0 if params.S > params.K else 0.0
            return {
                'delta': delta if option_type == 'call' else -delta,
                'gamma': 0.0,
                'theta': 0.0,
                'vega': 0.0,
                'rho': 0.0
            }
            
        # 计算基本参数
        d1 = BlackScholes.calculate_d1(params)
        d2 = BlackScholes.calculate_d2(params, d1)
        
        # 计算常用项
        sqrt_T = np.sqrt(params.T)
        exp_qT = np.exp(-params.q * params.T)
        exp_rT = np.exp(-params.r * params.T)
        n_d1 = norm.pdf(d1)
        
        # 计算Delta
        if option_type == 'call':
            delta = exp_qT * norm.cdf(d1)
        else:
            delta = -exp_qT * norm.cdf(-d1)
        
        # 计算Gamma（看涨和看跌期权相同）
        gamma = (n_d1 * exp_qT) / (params.S * params.sigma * sqrt_T)
        
        # 计算Theta
        if option_type == 'call':
            theta = (-exp_qT * params.S * params.sigma * n_d1 / (2 * sqrt_T) 
                    - params.r * params.K * exp_rT * norm.cdf(d2)
                    + params.q * params.S * exp_qT * norm.cdf(d1))
        else:
            theta = (-exp_qT * params.S * params.sigma * n_d1 / (2 * sqrt_T)
                    + params.r * params.K * exp_rT * norm.cdf(-d2)
                    - params.q * params.S * exp_qT * norm.cdf(-d1))
        
        # 计算Vega（看涨和看跌期权相同）
        vega = params.S * exp_qT * n_d1 * sqrt_T
        
        # 计算Rho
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

def test_known_values():
    """Test against known values from financial literature"""
    params = BlackScholesInput(
        S=100,  # Stock price
        K=100,  # Strike price
        T=1,    # Time to expiry (1 year)
        r=0.05, # Risk-free rate
        sigma=0.2,  # Volatility
        q=0.02  # Dividend yield
    )
    
    call_price = BlackScholes.price_call(params)
    put_price = BlackScholes.price_put(params)
    
    # Using more accurate expected values (based on standard Black-Scholes formula)
    # For at-the-money options (S=K=100):
    # - With dividend yield q=0.02
    # - With risk-free rate r=0.05
    # - With volatility sigma=0.2
    # - With time to maturity T=1 year
    expected_call = 9.227  # Updated expected value
    expected_put = 6.330   # Updated expected value
    
    # Using relative error instead of absolute error
    relative_error_call = np.abs((call_price - expected_call) / expected_call)
    relative_error_put = np.abs((put_price - expected_put) / expected_put)
    
    # Allow 0.1% relative error
    assert relative_error_call < 0.001, f"Call price error too large. Expected {expected_call}, got {call_price}"
    assert relative_error_put < 0.001, f"Put price error too large. Expected {expected_put}, got {put_price}" 