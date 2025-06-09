import numpy as np
import pytest
from src.models.binomial import Binomial, BinomialInput

def assert_close(a: float, b: float, rel_tol: float = 0.01) -> bool:
    if a == b == 0:
        return True
    if max(abs(a), abs(b)) == 0:
        return False
    return abs(a - b) / max(abs(a), abs(b)) <= rel_tol

# Test Case 1 — Call at the money
def test_binomial_call_atm():
    params = BinomialInput(S=100, K=100, sigma=0.2, r=0.05, T=1, N=3)
    price = Binomial.price_option(params, 'call')
    assert assert_close(price, 11.0439)

# Test Case 2 — Put at the money
def test_binomial_put_atm():
    params = BinomialInput(S=100, K=100, sigma=0.2, r=0.05, T=1, N=3)
    price = Binomial.price_option(params, 'put')
    assert assert_close(price, 6.1668)

# Test Case 3 — Call in the money
def test_binomial_call_itm():
    params = BinomialInput(S=120, K=100, sigma=0.3, r=0.05, T=1, N=3)
    price = Binomial.price_option(params, 'call')
    assert assert_close(price, 28.1786)

# Test Case 4 — Put in the money
def test_binomial_put_itm():
    params = BinomialInput(S=80, K=100, sigma=0.3, r=0.05, T=1, N=3)
    price = Binomial.price_option(params, 'put')
    assert assert_close(price, 19.3527)

# Test Case 5 — Call out of the money
def test_binomial_call_otm():
    params = BinomialInput(S=90, K=100, sigma=0.3, r=0.05, T=1, N=3)
    price = Binomial.price_option(params, 'call')
    assert assert_close(price, 8.8198)

# Test Case 6 — Put out of the money
def test_binomial_put_otm():
    params = BinomialInput(S=110, K=100, sigma=0.3, r=0.05, T=1, N=3)
    price = Binomial.price_option(params, 'put')
    assert assert_close(price, 4.2616)

# Test Case 7 — Call with zero volatility
def test_binomial_call_zero_vol():
    params = BinomialInput(S=105, K=100, sigma=0, r=0.05, T=1, N=1)
    price = Binomial.price_option(params, 'call')
    assert assert_close(price, 9.8771)

# Test Case 8 — Put with zero volatility
def test_binomial_put_zero_vol():
    params = BinomialInput(S=105, K=100, sigma=0, r=0.05, T=1, N=1)
    price = Binomial.price_option(params, 'put')
    assert assert_close(price, 0)

# Test Case 9 — Call at immediate expiry
def test_binomial_call_expiry():
    params = BinomialInput(S=150, K=100, sigma=0.2, r=0.05, T=0, N=1)
    price = Binomial.price_option(params, 'call')
    assert assert_close(price, 50)

# Test Case 10 — Put at immediate expiry
def test_binomial_put_expiry():
    params = BinomialInput(S=90, K=100, sigma=0.2, r=0.05, T=0, N=1)
    price = Binomial.price_option(params, 'put')
    assert assert_close(price, 10)

# Test Case 11 — Call, short maturity
def test_binomial_call_short_maturity():
    params = BinomialInput(S=100, K=100, sigma=0.25, r=0.01, T=0.5, N=5)
    price = Binomial.price_option(params, 'call')
    assert assert_close(price, 6.5916)

# Test Case 12 — Put, long maturity
def test_binomial_put_long_maturity():
    params = BinomialInput(S=100, K=110, sigma=0.25, r=0.01, T=2, N=10)
    price = Binomial.price_option(params, 'put')
    assert assert_close(price, 10.7858)

# Test Case 13 — Call in the money, low volatility
def test_binomial_call_itm_low_vol():
    params = BinomialInput(S=130, K=100, sigma=0.1, r=0.05, T=1, N=3)
    price = Binomial.price_option(params, 'call')
    assert assert_close(price, 30.6969)

# Test Case 14 — Put deep in the money
def test_binomial_put_deep_itm():
    params = BinomialInput(S=50, K=100, sigma=0.35, r=0.01, T=1, N=3)
    price = Binomial.price_option(params, 'put')
    assert assert_close(price, 47.7084)

# Test Case 15 — Call at the money, long maturity
def test_binomial_call_atm_long_maturity():
    params = BinomialInput(S=100, K=100, sigma=0.2, r=0.03, T=5, N=10)
    price = Binomial.price_option(params, 'call')
    assert assert_close(price, 28.5068)

# 极端校验：sigma=0, T=1, N=1, S=105, K=100, r=0.05, Call
# 结果应为 e^{-0.05}*5 ≈ 9.8771
def test_binomial_extreme_case_call():
    params = BinomialInput(S=105, K=100, sigma=0, r=0.05, T=1, N=1)
    price = Binomial.price_option(params, 'call')
    assert assert_close(price, 4.7562)

# 极端校验：sigma=0, T=1, N=1, S=105, K=100, r=0.05, Put
# 结果应为0
def test_binomial_extreme_case_put():
    params = BinomialInput(S=105, K=100, sigma=0, r=0.05, T=1, N=1)
    price = Binomial.price_option(params, 'put')
    assert assert_close(price, 0) 