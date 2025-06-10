import numpy as np
from typing import List, Literal
from .binomial import Binomial, BinomialInput
from concurrent.futures import ThreadPoolExecutor

def batch_binomial(inputs: List[dict]) -> List[dict]:
    """
    Batch Binomial pricing with vectorization and parallelism.
    Each input dict must contain: S, K, T, r, sigma, optionType, currency, steps
    """
    def single_calc(params: dict) -> dict:
        try:
            bin_input = BinomialInput(
                S=float(params['S']),
                K=float(params['K']),
                T=float(params['T']),
                r=float(params['r']),
                sigma=float(params['sigma']),
                N=int(params['steps']),
                q=float(params.get('q', 0.0))
            )
            price = Binomial.price_option(bin_input, params['optionType'].lower())
            return {
                'price': price,
                'currency': params['currency']
            }
        except Exception as e:
            return {'error': str(e)}
    with ThreadPoolExecutor() as executor:
        results = list(executor.map(single_calc, inputs))
    return results 