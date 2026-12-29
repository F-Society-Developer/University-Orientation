# Car Price API

Interactive documentation is available at `/docs` (Swagger UI) while the API runs.

## Conventions

- **Access levels:** *Public* (no token), *User* (any logged-in account), *Admin* (role `admin`).
<<<<<<< HEAD
- **Testing without login:** set `AUTH_DISABLED=true` in `backend/.env` and restart. Every request then acts as a built-in admin. Never use it on a public deployment.
- **Authentication:** send `Authorization: Bearer <token>`. In Swagger, click **Authorize** and use your e-mail as the username.
- **Format:** JSON, except `POST /auth/token`, which takes form data.
- **Prices:** Indian rupees (INR), the currency of the training data. Estimates also give `predicted_price_mga`, a reference in Malagasy ariary converted with a daily exchange rate. If the rate service cannot be reached, the last known rate or `INR_TO_MGA_RATE` is used; without either, the MGA price is `null`. [Rates By Exchange Rate API](https://www.exchangerate-api.com).
=======
- **Authentication:** send `Authorization: Bearer <token>`. In Swagger, click **Authorize** and use your e-mail as the username.
- **Format:** JSON, except `POST /auth/token`, which takes form data.
- **Prices:** Indian rupees (INR), from the training data.
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
- **Tracing:** every response has an `X-Trace-Id` header. You can send your own UUID in the same header.
- **Common errors:** `401` missing or invalid token, `403` disabled account or admin access required, `422` invalid input. Error messages are in French.

## Health and model information

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Returns `{"status": "ok"}`. |
| GET | `/model/info` | Public | Model currently in production. `404` if there is none. |

## Authentication

| Method | Path | Access | Body | Description |
|---|---|---|---|---|
| POST | `/auth/register` | Public | `email`, `password` (8 to 128 characters), optional `first_name`, `last_name` | Creates an account and e-mails a 6-digit code. `409` e-mail already used, `503` account created but e-mail not sent. |
| POST | `/auth/verify-email` | Public | `email`, `otp` | Verifies the address. `400` wrong or expired code, `429` too many attempts. |
| POST | `/auth/resend-otp` | Public | `email` | Sends a new code. `429` if requested too soon, `503` e-mail not sent. |
| POST | `/auth/login` | Public | `email`, `password` | Returns `access_token`. `401` wrong credentials, `403` unverified or disabled account. |
| POST | `/auth/token` | Public | form: `username` (e-mail), `password` | Same as login, in OAuth2 password flow format (used by Swagger). |
| GET | `/auth/me` | User | | Current account. |

## Car catalog

Built from the training data. `404` for an unknown brand or model, `503` if the data is unavailable.

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/catalog/options` | Public | Allowed values for `fuel`, `seller_type`, `transmission`, `owner`, plus `year_min` and `year_max`. |
| GET | `/catalog/brands` | Public | List of brands. |
| GET | `/catalog/brands/{brand}/models` | Public | Models of a brand. |
| GET | `/catalog/brands/{brand}/models/{model}` | Public | Number of listings, typical values, fuels and transmissions seen for this car. |

## Predictions

A user only sees their own predictions.

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/predictions` | User | Estimates a price (`201`). |
| GET | `/predictions` | User | History, newest first. Query: `limit` (1 to 100, default 20), `offset`. |
| GET | `/predictions/{id}` | User | One prediction. `404` if not found. |
| POST | `/predictions/{id}/feedback` | User | Rates it or reports the real price. Only once (`409` afterwards). |

### `POST /predictions`

```json
{
  "brand": "Maruti",
  "model": "Swift",
  "year": 2017,
  "km_driven": 45000,
  "fuel": "Diesel",
  "seller_type": "Individual",
  "transmission": "Manual",
  "owner": "First Owner"
}
```

| Field | Required | Limits |
|---|---|---|
| `brand`, `model` | yes | From the catalog |
| `year` | yes | 1980 to 2100 |
| `km_driven` | yes | 0 to 500000 |
| `fuel`, `seller_type`, `transmission`, `owner` | yes | From `/catalog/options` |
| `mileage` | no | 5 to 50 |
| `engine` | no | 500 to 7000 |
| `max_power` | no | 20 to 700 |
| `seats` | no | 2 to 14 |

<<<<<<< HEAD
Omitted optional fields take the typical value for that car. The response contains `predicted_price` (INR), `currency`, `predicted_price_mga`, `exchange_rate` (INR to MGA rate applied), `status`, `latency_ms`, the `input_snapshot` actually used and `model_version_id`.
=======
Omitted optional fields take the typical value for that car. The response contains `predicted_price`, `currency`, `status`, `latency_ms`, the `input_snapshot` actually used and `model_version_id`.
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda

Errors: `422` unknown car or option, `503` no model in production (see `/admin/models/sync`), `500` prediction failed.

### `POST /predictions/{id}/feedback`

At least one of `rating` or `actual_price` is required.

```json
{ "rating": 4, "actual_price": 580000, "comment": "Close to the sale price" }
```

<<<<<<< HEAD
`rating` is 1 to 5, `actual_price` (in INR) is greater than 0, `comment` is at most 1000 characters.
=======
`rating` is 1 to 5, `actual_price` is greater than 0, `comment` is at most 1000 characters.
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda

## Administration

All endpoints below require an admin account.

### Users

| Method | Path | Description |
|---|---|---|
| GET | `/admin/users` | Accounts, newest first. Query: `limit` (1 to 200, default 50), `offset`, `search` (e-mail or name). |
| GET | `/admin/users/{id}` | One account. |
| PATCH | `/admin/users/{id}` | Any of `first_name`, `last_name`, `role`, `is_active` (`false` disables the account). |
| POST | `/admin/users/{id}/password` | Body: `password` (8 to 128 characters). Already issued tokens stay valid until they expire. |
| POST | `/admin/users/{id}/verify-email` | Marks the e-mail as verified without a code. |
| DELETE | `/admin/users/{id}` | Permanently deletes the account and its predictions. Audit events are kept, without the actor reference. Disabling is the reversible alternative. |
| POST | `/admin/users` | Creates an account. Body: `email`, `password` (8 characters minimum), `role` (`user`, `admin`), optional names. The user still has to verify the e-mail. `409` e-mail already used, `503` user created but e-mail not sent. |

Unknown accounts return `404`. Admins cannot change their own role, disable or delete themselves (`409`).

### Model registry

| Method | Path | Description |
|---|---|---|
| POST | `/admin/models/sync` | Registers the trained model file and puts it in production, archiving the previous one. Run it after first setup and after each retraining (restart the API first). `503` if model files are missing. |
| GET | `/admin/models` | All model versions. |
| GET | `/admin/models/{id}` | One version. |
| POST | `/admin/models` | Registers a version manually. Required: `name`, `version`, `training_type` (`initial`, `manual_retraining`, `drift_retraining`). `409` duplicate version or MLflow run, `400` unknown parent model. |
| PATCH | `/admin/models/{id}` | Updates metadata (metrics, MLflow, DVC, Docker, environment and so on). |
| PATCH | `/admin/models/{id}/status` | Body: `status` (`candidate`, `validated`, `production`, `rejected`, `archived`). Does not archive other versions. |

Predictions only work when the version matching the local model file has status `production`.

### Monitoring, audit and statistics

| Method | Path | Description |
|---|---|---|
| GET | `/admin/monitoring` | Recorded monitoring runs. |
<<<<<<< HEAD
| POST | `/admin/monitoring` | Records a run computed elsewhere. Required: `model_version_id`, `environment` (`development`, `staging`, `production`), `period_start`, `period_end`, `sample_count`, `data_drift_detected`, `prediction_drift_detected`. Optional scores and reports. |
| POST | `/admin/monitoring/run` | Computes drift (Population Stability Index, threshold 0.2) between the training data and recent predictions of the production model. Query: `days` (default 30), `min_samples` (default 50). `409` not enough predictions, `404` no production model. |
=======
| POST | `/admin/monitoring` | Records a run computed elsewhere. Required: `model_version_id`, `environment` (`development`, `staging`, `production`), `period_start`, `period_end`, `sample_count`, `data_drift_detected`, `prediction_drift_detected`. Optional scores and reports. The API does not compute drift itself. |
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
| GET | `/admin/audit-events` | Latest audit events. Query: `limit` (1 to 500, default 100). |
| GET | `/admin/stats` | User count, prediction counts, average latency and rating, mean absolute error (%) against reported real prices, production model and latest monitoring run. |

## Typical first use

1. Log in as admin (**Authorize** in Swagger).
2. `POST /admin/models/sync`
3. `GET /catalog/brands`, then `GET /catalog/brands/{brand}/models`
4. `POST /predictions`
5. `POST /predictions/{id}/feedback`
<<<<<<< HEAD

## Model pipeline

From `backend/`, with the database running:

```bash
python -m app.ml.pipeline
```

It checks the raw data, cleans it, trains and evaluates the models, and puts the best one in production if it beats the baseline and is not more than 10 % worse than the current one (`--force` skips this check). Logs are written to `backend/logs/pipeline.log`. Restart the API afterwards.
=======
>>>>>>> feb14beeee7b135ddd4319df3803bd76e8deedda
