"""Load the published pipeline, or an explicit local artifact for development."""
import os
import sys
from pathlib import Path

import joblib
ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
if str(SRC) not in sys.path:
    sys.path.insert(0, str(SRC))

from environment import load_local_env  # noqa: E402

load_local_env(ROOT / ".env")
os.environ.setdefault("HF_HOME", str(ROOT / ".cache" / "huggingface"))

from huggingface_hub import HfApi, get_token, hf_hub_download  # noqa: E402


def load_model():
    """Return (model, metadata) and resolve the Hub branch to an immutable SHA."""
    local_path = os.getenv("MODEL_PATH")
    if local_path:
        model_path = Path(local_path)
        if not model_path.is_absolute():
            model_path = ROOT / model_path
        model = joblib.load(model_path)
        return model, {
            "repository": "local",
            "revision": model_path.name,
            "framework": "scikit-learn",
            "model_type": type(model).__name__,
        }

    repo_id = os.getenv(
        "HF_MODEL_REPO_ID",
        os.getenv("HF_REPO_ID", "antonioclaret44/car-price-prediction"),
    )
    revision = os.getenv("HF_MODEL_REVISION", "main")
    token = os.getenv("HF_TOKEN") or get_token()

    model_path = hf_hub_download(
        repo_id=repo_id,
        filename="model.joblib",
        repo_type="model",
        revision=revision,
        token=token,
    )
    model = joblib.load(model_path)
    info = HfApi(token=token).model_info(
        repo_id=repo_id,
        revision=revision,
    )
    return model, {
        "repository": repo_id,
        "revision": info.sha,
        "framework": "scikit-learn",
        "model_type": type(model).__name__,
    }
