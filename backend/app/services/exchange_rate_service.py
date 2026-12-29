"""INR to MGA rate. The model is trained on Indian rupee prices.

Rates By Exchange Rate API: https://www.exchangerate-api.com
(free open access endpoint, no key, updated once a day, attribution required).
"""

import json
import logging
import os
import time
from decimal import Decimal
from urllib.request import urlopen

RATE_URL = "https://open.er-api.com/v6/latest/INR"
CACHE_SECONDS = 24 * 3600
RETRY_SECONDS = 300

logger = logging.getLogger(__name__)

_rate: Decimal | None = None
_next_fetch = 0.0


class ExchangeRateUnavailableError(Exception):
    pass


def _fetch_rate() -> Decimal:
    with urlopen(RATE_URL, timeout=5) as response:
        payload = json.load(response)
    rate = Decimal(str(payload["rates"]["MGA"]))
    if rate <= 0:
        raise ValueError("Invalid exchange rate")
    return rate


def get_inr_to_mga_rate() -> Decimal:
    """Cached live rate, else the last one seen, else INR_TO_MGA_RATE."""
    global _rate, _next_fetch

    if time.monotonic() >= _next_fetch:
        try:
            _rate = _fetch_rate()
            _next_fetch = time.monotonic() + CACHE_SECONDS
        except (OSError, ValueError, KeyError, ArithmeticError):
            logger.warning("Exchange rate fetch failed", exc_info=True)
            _next_fetch = time.monotonic() + RETRY_SECONDS

    if _rate is not None:
        return _rate
    fallback = os.getenv("INR_TO_MGA_RATE")
    if fallback:
        return Decimal(fallback)
    raise ExchangeRateUnavailableError("Taux de change indisponible.")
