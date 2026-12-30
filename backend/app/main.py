import logging
from uuid import UUID, uuid4

from fastapi import FastAPI, Request

from app.api.routes.admin_audit_events import (
    router as admin_audit_events_router,
)
from app.api.routes.admin_feedback import router as admin_feedback_router
from app.api.routes.admin_models import (
    router as admin_models_router,
)
from app.api.routes.admin_monitoring import (
    router as admin_monitoring_router,
)
from app.api.routes.admin_stats import router as admin_stats_router
from app.api.routes.admin_users import router as admin_users_router
from app.api.routes.auth import router as auth_router
from app.api.routes.catalog import router as catalog_router
from app.api.routes.model_info import router as model_info_router
from app.api.routes.predictions import router as predictions_router
from app.core import config
from app.core.trace import (
    bind_trace_id,
    reset_trace_id,
)

app = FastAPI(
    title="Car Price API",
    version="1.0.0",
)

if config.AUTH_DISABLED:
    logging.getLogger("uvicorn.error").warning(
        "AUTH_DISABLED is on: anyone can use every endpoint as admin."
    )


@app.middleware("http")
async def trace_id_middleware(
    request: Request,
    call_next,
):
    incoming_trace_id = request.headers.get("X-Trace-Id")

    try:
        trace_id = UUID(incoming_trace_id) if incoming_trace_id else uuid4()
    except ValueError:
        trace_id = uuid4()

    token = bind_trace_id(trace_id)

    try:
        response = await call_next(request)

        response.headers["X-Trace-Id"] = str(trace_id)

        return response

    finally:
        reset_trace_id(token)


# routes
app.include_router(auth_router)
app.include_router(catalog_router)
app.include_router(predictions_router)
app.include_router(admin_users_router)
app.include_router(admin_models_router)
app.include_router(admin_feedback_router)
app.include_router(admin_monitoring_router)
app.include_router(admin_audit_events_router)
app.include_router(admin_stats_router)
app.include_router(model_info_router)


@app.get("/health")
def health():
    return {"status": "available"}
