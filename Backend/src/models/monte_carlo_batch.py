import numpy as np
from typing import List, Literal
from .monte_carlo import MonteCarlo, MonteCarloInput
from concurrent.futures import ThreadPoolExecutor

def batch_monte_carlo(inputs: List[dict]) -> List[dict]:
    """
    Batch Monte Carlo pricing with vectorization and parallelism.
    Each input dict must contain: S, K, T, r, sigma, optionType, currency, nbSimulations
    """
    def single_calc(params: dict) -> dict:
        try:
            mc_input = MonteCarloInput(
                S=float(params['S']),
                K=float(params['K']),
                T=float(params['T']),
                r=float(params['r']),
                sigma=float(params['sigma']),
                M=int(params['nbSimulations']),
                q=float(params.get('q', 0.0))
            )
            price = MonteCarlo.price_option(mc_input, params['optionType'].lower())
            return {
                'price': price,
                'currency': params['currency']
            }
        except Exception as e:
            return {'error': str(e)}
    with ThreadPoolExecutor() as executor:
        results = list(executor.map(single_calc, inputs))
    return results 