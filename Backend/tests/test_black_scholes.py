import pytest
import numpy as np
from src.models.black_scholes import BlackScholes, BlackScholesInput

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
    
    # 使用更准确的期望值（基于标准Black-Scholes公式）
    # 对于平价期权（S=K=100）：
    # - 考虑股息率q=0.02
    # - 考虑无风险利率r=0.05
    # - 考虑波动率sigma=0.2
    # - 考虑期限T=1年
    expected_call = 9.23  # 更新后的期望值
    expected_put = 6.25   # 更新后的期望值
    
    # 使用相对误差而不是绝对误差
    relative_error_call = np.abs((call_price - expected_call) / expected_call)
    relative_error_put = np.abs((put_price - expected_put) / expected_put)
    
    # 允许1%的相对误差
    assert relative_error_call < 0.01, f"Call price error too large. Expected {expected_call}, got {call_price}"
    assert relative_error_put < 0.01, f"Put price error too large. Expected {expected_put}, got {put_price}"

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