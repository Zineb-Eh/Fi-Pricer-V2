import numpy as np
from typing import List, Literal
from .black_scholes import BlackScholes, BlackScholesInput
from concurrent.futures import ThreadPoolExecutor

def batch_black_scholes(inputs: List[dict]) -> List[dict]:
    """
    Batch Black-Scholes pricing with vectorization and parallelism.
    Each input dict must contain: S, K, T, r, sigma, optionType, currency
    """
    def single_calc(params: dict) -> dict:
        try:
            bs_input = BlackScholesInput(
                S=float(params['S']),
                K=float(params['K']),
                T=float(params['T']),
                r=float(params['r']),
                sigma=float(params['sigma']),
                q=float(params.get('q', 0.0))
            )
            if params['optionType'].lower() == 'call':
                price = BlackScholes.price_call(bs_input)
            else:
                price = BlackScholes.price_put(bs_input)
            greeks = BlackScholes.calculate_greeks(bs_input, params['optionType'].lower())
            return {
                'price': price,
                'delta': greeks['delta'],
                'gamma': greeks['gamma'],
                'theta': greeks['theta'],
                'vega': greeks['vega'],
                'rho': greeks['rho'],
                'currency': params['currency']
            }
        except Exception as e:
            return {'error': str(e)}
    with ThreadPoolExecutor() as executor:
        results = list(executor.map(single_calc, inputs))
    return results 