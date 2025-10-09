from typing import List
from .black_scholes_batch import batch_black_scholes
from .binomial_batch import batch_binomial
from .monte_carlo_batch import batch_monte_carlo
from concurrent.futures import ThreadPoolExecutor

def batch_all_models(inputs: List[dict]) -> dict:
    """
    Batch ALL models: Black-Scholes, Binomial, Monte Carlo in parallel.
    Each input dict should contain all parameters.
    Returns dict: {'black_scholes': [...], 'binomial': [...], 'monte_carlo': [...]}.
    """
    with ThreadPoolExecutor() as executor:
        future_bs = executor.submit(batch_black_scholes, inputs)
        future_bin = executor.submit(batch_binomial, inputs)
        future_mc = executor.submit(batch_monte_carlo, inputs)
        results = {
            'black_scholes': future_bs.result(),
            'binomial': future_bin.result(),
            'monte_carlo': future_mc.result()
        }
    return results 