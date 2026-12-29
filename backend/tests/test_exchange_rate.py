from decimal import Decimal

import pytest

from app.services import exchange_rate_service as service


def test_rate_is_cached_and_falls_back(monkeypatch):
    def offline():
        raise OSError("offline")

    monkeypatch.setattr(service, "_rate", None)
    monkeypatch.setattr(service, "_next_fetch", 0.0)
    monkeypatch.setattr(service, "_fetch_rate", offline)
    monkeypatch.delenv("INR_TO_MGA_RATE", raising=False)
    with pytest.raises(service.ExchangeRateUnavailableError):
        service.get_inr_to_mga_rate()

    monkeypatch.setenv("INR_TO_MGA_RATE", "50")
    assert service.get_inr_to_mga_rate() == Decimal("50")

    monkeypatch.setattr(service, "_next_fetch", 0.0)
    monkeypatch.setattr(service, "_fetch_rate", lambda: Decimal("49.5"))
    assert service.get_inr_to_mga_rate() == Decimal("49.5")
    monkeypatch.setattr(service, "_fetch_rate", offline)
    assert service.get_inr_to_mga_rate() == Decimal("49.5")
