[Overview](../README.md) · [Architecture](ARCHITECTURE.md) · [Backend](BACKEND.md) · [API](API.md) · [Frontend](FRONTEND.md) · [ML](ML.md) · [Monitoring](MONITORING.md) · [Deployment](DEPLOYMENT.md) · [OCR](OCR.md)

# OCR

Scripts in `Ocr/src/` that extract student information and marks from scanned French transcripts with PaddleOCR. The car price application does not use them (see [Architecture](ARCHITECTURE.md)).

| Path | Role |
|---|---|
| `main.py`, `process_all.py` | Run the extraction |
| `extraction/` | Student, table and summary extraction |
| `normalization/`, `validation/` | Clean and check the result |
| `dataset_builder.py` | Build the dataset |

Dependencies: `Ocr/requirements.txt`. File paths are written in the scripts, so check them before running.

**Personal data:** `Ocr/data` contains student records. Restrict access to the repository and do not publish these files.
