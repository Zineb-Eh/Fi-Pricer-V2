import pytest
import numpy as np
from src.models.black_scholes import BlackScholes, BlackScholesInput

class TestBlackScholesScenarios:
    """Functional tests for Black-Scholes model under different market scenarios"""

    def test_in_the_money_call(self):
        """Test in-the-money call option pricing"""
        params = BlackScholesInput(
            S=110,  # Stock price above strike
            K=100,  # Strike price
            T=0.5,  # 6 months to expiry
            r=0.05,
            sigma=0.2
        )
        
        price = BlackScholes.price_call(params)
        intrinsic_value = params.S - params.K
        
        assert price > intrinsic_value  # Price should be greater than intrinsic value
        assert price > 10  # Price should be more than S-K due to time value

    def test_out_of_the_money_put(self):
        """Test out-of-the-money put option pricing"""
        params = BlackScholesInput(
            S=120,  # Stock price well above strike
            K=100,  # Strike price
            T=0.5,  # 6 months to expiry
            r=0.05,
            sigma=0.2
        )
        
        price = BlackScholes.price_put(params)
        assert price > 0  # Should have some time value
        assert price < 5  # But not too expensive given it's OTM

    def test_high_volatility_impact(self):
        """Test impact of high volatility on option prices"""
        base_params = BlackScholesInput(
            S=100,
            K=100,
            T=1,
            r=0.05,
            sigma=0.2
        )
        
        high_vol_params = BlackScholesInput(
            S=100,
            K=100,
            T=1,
            r=0.05,
            sigma=0.4  # Double the volatility
        )
        
        base_call = BlackScholes.price_call(base_params)
        high_vol_call = BlackScholes.price_call(high_vol_params)
        
        assert high_vol_call > base_call  # Higher volatility should increase price

    def test_dividend_impact(self):
        """Test impact of dividends on option prices"""
        no_div_params = BlackScholesInput(
            S=100,
            K=100,
            T=1,
            r=0.05,
            sigma=0.2,
            q=0.0
        )
        
        with_div_params = BlackScholesInput(
            S=100,
            K=100,
            T=1,
            r=0.05,
            sigma=0.2,
            q=0.03  # 3% dividend yield
        )
        
        no_div_call = BlackScholes.price_call(no_div_params)
        with_div_call = BlackScholes.price_call(with_div_params)
        
        assert with_div_call < no_div_call  # Dividends should reduce call price

    def test_time_decay(self):
        """Test time decay effect on option prices"""
        long_time_params = BlackScholesInput(
            S=100,
            K=100,
            T=1,
            r=0.05,
            sigma=0.2
        )
        
        short_time_params = BlackScholesInput(
            S=100,
            K=100,
            T=0.25,  # 3 months
            r=0.05,
            sigma=0.2
        )
        
        long_call = BlackScholes.price_call(long_time_params)
        short_call = BlackScholes.price_call(short_time_params)
        
        assert long_call > short_call  # Longer time should mean higher price

    def test_interest_rate_sensitivity(self):
        """Test sensitivity to interest rate changes"""
        low_rate_params = BlackScholesInput(
            S=100,
            K=100,
            T=1,
            r=0.02,
            sigma=0.2
        )
        
        high_rate_params = BlackScholesInput(
            S=100,
            K=100,
            T=1,
            r=0.08,
            sigma=0.2
        )
        
        low_rate_call = BlackScholes.price_call(low_rate_params)
        high_rate_call = BlackScholes.price_call(high_rate_params)
        
        assert high_rate_call > low_rate_call  # Higher rates increase call prices

    def test_deep_itm_otm_options(self):
        """Test deep in-the-money and out-of-the-money options"""
        deep_itm_call_params = BlackScholesInput(
            S=150,  # Deep ITM
            K=100,
            T=0.5,
            r=0.05,
            sigma=0.2
        )
        
        deep_otm_call_params = BlackScholesInput(
            S=50,   # Deep OTM
            K=100,
            T=0.5,
            r=0.05,
            sigma=0.2
        )
        
        deep_itm_call = BlackScholes.price_call(deep_itm_call_params)
        deep_otm_call = BlackScholes.price_call(deep_otm_call_params)
        
        assert deep_itm_call > 50  # Should be worth more than intrinsic value
        assert deep_otm_call < 5   # Should have small time value 