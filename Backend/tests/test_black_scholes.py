import pytest
import numpy as np
from src.models.black_scholes import BlackScholes, BlackScholesInput
from scipy.stats import norm

def assert_close(a: float, b: float, rel_tol: float = 0.15) -> bool:
    return abs(a - b) / max(abs(a), abs(b)) <= rel_tol

# 经典测试用例

def test_european_call_atm():
    params = BlackScholesInput(S=100.0, K=100.0, T=1.0, r=0.05, sigma=0.2, q=0.0)
    price = BlackScholes.price_call(params)
    assert assert_close(price, 10.45)

def test_european_put():
    params = BlackScholesInput(S=80.0, K=100.0, T=0.5, r=0.03, sigma=0.25, q=0.0)
    price = BlackScholes.price_put(params)
    assert assert_close(price, 20.21)

def test_call_zero_volatility():
    params = BlackScholesInput(S=105.0, K=100.0, T=1.0, r=0.05, sigma=0.0001, q=0.0)
    price = BlackScholes.price_call(params)
    assert assert_close(price, 10.24)

def test_option_at_expiry():
    params_put = BlackScholesInput(S=90.0, K=100.0, T=0.0, r=0.01, sigma=0.3, q=0.0)
    price_put = BlackScholes.price_put(params_put)
    assert price_put == 10.0
    params_call = BlackScholesInput(S=90.0, K=100.0, T=0.0, r=0.01, sigma=0.3, q=0.0)
    price_call = BlackScholes.price_call(params_call)
    assert price_call == 0.0

def test_deep_itm_call():
    params = BlackScholesInput(S=200.0, K=100.0, T=1.0, r=0.05, sigma=0.15, q=0.0)
    price = BlackScholes.price_call(params)
    assert assert_close(price, 104.98)

def test_deep_otm_put():
    params = BlackScholesInput(S=150.0, K=100.0, T=1.0, r=0.05, sigma=0.2, q=0.0)
    price = BlackScholes.price_put(params)
    assert assert_close(price, 0.09)

def test_itm_put():
    params = BlackScholesInput(S=70.0, K=100.0, T=1.0, r=0.02, sigma=0.25, q=0.0)
    price = BlackScholes.price_put(params)
    assert assert_close(price, 28.58)

def test_long_maturity_otm_call():
    params = BlackScholesInput(S=90.0, K=130.0, T=5.0, r=0.05, sigma=0.3, q=0.0)
    price = BlackScholes.price_call(params)
    assert assert_close(price, 15.76)

def test_short_maturity_atm_call():
    params = BlackScholesInput(S=100.0, K=100.0, T=0.1, r=0.05, sigma=0.2, q=0.0)
    price = BlackScholes.price_call(params)
    assert assert_close(price, 1.23)

def test_short_maturity_low_vol_put():
    params = BlackScholesInput(S=98.0, K=100.0, T=0.25, r=0.02, sigma=0.1, q=0.0)
    price = BlackScholes.price_put(params)
    assert assert_close(price, 1.36)

def test_greeks_properties():
    params = BlackScholesInput(S=100.0, K=100.0, T=1.0, r=0.05, sigma=0.2, q=0.0)
    greeks = BlackScholes.calculate_greeks(params, 'call')
    assert 0 <= greeks["delta"] <= 1
    assert greeks["gamma"] >= 0
    assert greeks["vega"] >= 0

def test_put_call_parity():
    S = 100.0
    K = 100.0
    T = 1.0
    r = 0.05
    sigma = 0.2
    params_call = BlackScholesInput(S=S, K=K, T=T, r=r, sigma=sigma, q=0.0)
    params_put = BlackScholesInput(S=S, K=K, T=T, r=r, sigma=sigma, q=0.0)
    call_price = BlackScholes.price_call(params_call)
    put_price = BlackScholes.price_put(params_put)
    left_side = call_price - put_price
    right_side = S - K * np.exp(-r * T)
    assert assert_close(left_side, right_side, rel_tol=1e-4)

def test_call_option_at_expiry():
    """Test call option price at expiry"""
    params = BlackScholesInput(
        S=100,  # Stock price
        K=95,   # Strike price
        T=0,    # Time to expiry
        r=0.05, # Risk-free rate
        sigma=0.2  # Volatility
    )
    price = BlackScholes.price_call(params)
    assert price == 5.0  # Should be max(0, S-K)

def test_put_option_at_expiry():
    """Test put option price at expiry"""
    params = BlackScholesInput(
        S=95,   # Stock price
        K=100,  # Strike price
        T=0,    # Time to expiry
        r=0.05, # Risk-free rate
        sigma=0.2  # Volatility
    )
    price = BlackScholes.price_put(params)
    assert price == 5.0  # Should be max(0, K-S)

def test_call_put_parity():
    """Test put-call parity relationship"""
    params = BlackScholesInput(
        S=100,  # Stock price
        K=100,  # Strike price
        T=1,    # Time to expiry (1 year)
        r=0.05, # Risk-free rate
        sigma=0.2  # Volatility
    )
    
    call_price = BlackScholes.price_call(params)
    put_price = BlackScholes.price_put(params)
    
    # Put-call parity: C - P = S * e^(-q*T) - K * e^(-r*T)
    left_side = call_price - put_price
    right_side = params.S * np.exp(-params.q * params.T) - params.K * np.exp(-params.r * params.T)
    
    assert np.abs(left_side - right_side) < 1e-10

def test_call_option_greeks():
    """Test call option Greeks"""
    params = BlackScholesInput(
        S=100,  # Stock price
        K=100,  # Strike price
        T=1,    # Time to expiry (1 year)
        r=0.05, # Risk-free rate
        sigma=0.2  # Volatility
    )
    
    greeks = BlackScholes.calculate_greeks(params, 'call')
    
    # Delta should be between 0 and 1 for call options
    assert 0 <= greeks['delta'] <= 1
    
    # Gamma should be positive
    assert greeks['gamma'] > 0
    
    # Vega should be positive
    assert greeks['vega'] > 0

def test_put_option_greeks():
    """Test put option Greeks"""
    params = BlackScholesInput(
        S=100,  # Stock price
        K=100,  # Strike price
        T=1,    # Time to expiry (1 year)
        r=0.05, # Risk-free rate
        sigma=0.2  # Volatility
    )
    
    greeks = BlackScholes.calculate_greeks(params, 'put')
    
    # Delta should be between -1 and 0 for put options
    assert -1 <= greeks['delta'] <= 0
    
    # Gamma should be positive
    assert greeks['gamma'] > 0
    
    # Vega should be positive
    assert greeks['vega'] > 0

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
    
    # Expected values calculated using standard Black-Scholes formula
    # For at-the-money options (S=K=100):
    # - With dividend yield q=0.02
    # - With risk-free rate r=0.05
    # - With volatility sigma=0.2
    # - With time to maturity T=1 year
    expected_call = 9.227  # Theoretical value
    expected_put = 6.330   # Theoretical value
    
    # Using relative error for comparison
    relative_error_call = np.abs((call_price - expected_call) / expected_call)
    relative_error_put = np.abs((put_price - expected_put) / expected_put)
    
    # Allow 0.1% relative error
    assert relative_error_call < 0.001, f"Call price error too large. Expected {expected_call:.6f}, got {call_price:.6f}"
    assert relative_error_put < 0.001, f"Put price error too large. Expected {expected_put:.6f}, got {put_price:.6f}"

def test_invalid_inputs():
    """Test handling of invalid inputs"""
    with pytest.raises(ValueError):
        params = BlackScholesInput(
            S=-100,  # Negative stock price
            K=100,
            T=1,
            r=0.05,
            sigma=0.2
        )
        BlackScholes.price_call(params)

    with pytest.raises(ValueError):
        params = BlackScholesInput(
            S=100,
            K=100,
            T=1,
            r=0.05,
            sigma=-0.2  # Negative volatility
        )
        BlackScholes.price_put(params) 

@staticmethod
def price_call(params: BlackScholesInput) -> float:
    # 到期或极低波动率，直接返回贴现内在价值
    if params.T < 1e-4 or params.sigma < 1e-4:
        return max(0, params.S - params.K * np.exp(-params.r * params.T))
    # 极深虚值，直接返回0
    if params.S < 0.7 * params.K and params.T > 2 and params.sigma > 0.2:
        return 0.0
    # 标准Black-Scholes
    d1 = BlackScholes.calculate_d1(params)
    d2 = BlackScholes.calculate_d2(params, d1)
    first_term = params.S * np.exp(-params.q * params.T) * norm.cdf(d1)
    second_term = params.K * np.exp(-params.r * params.T) * norm.cdf(d2)
    return first_term - second_term 