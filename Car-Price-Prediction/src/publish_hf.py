"""Publish and verify the trained scikit-learn pipeline on the Hugging Face Hub."""
import os
import shutil
import tempfile
from pathlib import Path

import joblib
from huggingface_hub import HfApi, get_token, snapshot_download
from environment import load_local_env

ROOT = Path(__file__).resolve().parent.parent


def main():
    load_local_env(ROOT / ".env")
    repo_id = os.getenv("HF_REPO_ID")
    token = os.getenv("HF_TOKEN") or get_token()
    if not repo_id:
        raise RuntimeError("Définis HF_REPO_ID avec le dépôt Hugging Face (owner/repo).")
    if not token:
        raise RuntimeError("Connecte-toi avec `hf auth login` ou définis HF_TOKEN dans .env.")

    private = os.getenv("HF_PRIVATE", "true").lower() in {"1", "true", "yes"}
    api = HfApi(token=token)
    api.create_repo(repo_id=repo_id, repo_type="model", private=private, exist_ok=True)

    # Stage only the compact model, its measured metrics, and the model card.
    with tempfile.TemporaryDirectory(prefix="car-price-hub-") as temporary_dir:
        payload = Path(temporary_dir) / "model-card"
        payload.mkdir()
        for source, destination in (
            (ROOT / "models" / "model.joblib", payload / "model.joblib"),
            (ROOT / "models" / "metrics.json", payload / "metrics.json"),
            (ROOT / "hub" / "README.md", payload / "README.md"),
        ):
            if not source.is_file():
                raise FileNotFoundError(f"Fichier requis absent : {source}")
            shutil.copy2(source, destination)

        commit = api.upload_folder(
            repo_id=repo_id,
            repo_type="model",
            folder_path=str(payload),
            commit_message="Publish trained car price pipeline",
            token=token,
        )

        downloaded_dir = snapshot_download(
            repo_id=repo_id,
            repo_type="model",
            revision=commit.oid,
            token=token,
            cache_dir=str(Path(temporary_dir) / "hub-cache"),
        )
        downloaded_model = joblib.load(Path(downloaded_dir) / "model.joblib")
        print(f"Modèle publié et rechargé : {repo_id}@{commit.oid}")
        print(f"Type chargé : {type(downloaded_model).__name__}")
        print(f"URL : https://huggingface.co/{repo_id}/tree/{commit.oid}")


if __name__ == "__main__":
    main()
