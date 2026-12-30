"""Send a drift report to the Evidently UI, if one is configured."""

import logging

import pandas as pd

from app.core import config

PROJECT_NAME = "Car Price"

logger = logging.getLogger(__name__)


def _create_project(workspace):
    from evidently.sdk.models import PanelMetric
    from evidently.sdk.panels import line_plot_panel

    project = workspace.create_project(PROJECT_NAME)
    project.dashboard.add_panel(
        line_plot_panel(
            title="Share of drifted columns",
            values=[
                PanelMetric(
                    metric="evidently:metric_v2:DriftedColumnsCount",
                    metric_labels={"value_type": "share"},
                )
            ],
        ),
        tab="Drift",
    )
    return project


def publish_drift_report(
    reference: pd.DataFrame,
    current: pd.DataFrame,
    numeric: list[str],
    categorical: list[str],
    threshold: float,
) -> str | None:
    """Return the address of the report, or None if nothing was published."""
    if not config.EVIDENTLY_URL:
        return None

    try:
        # Imported here: slow to load, and only needed when a UI is configured.
        from evidently import DataDefinition, Dataset, Report
        from evidently.presets import DataDriftPreset
        from evidently.ui.workspace import RemoteWorkspace

        definition = DataDefinition(
            numerical_columns=numeric, categorical_columns=categorical
        )
        columns = [*numeric, *categorical]
        snapshot = Report(
            [DataDriftPreset(method="psi", threshold=threshold)]
        ).run(
            Dataset.from_pandas(current[columns], data_definition=definition),
            Dataset.from_pandas(reference[columns], data_definition=definition),
        )

        workspace = RemoteWorkspace(config.EVIDENTLY_URL)
        found = workspace.search_project(PROJECT_NAME)
        project = found[0] if found else _create_project(workspace)
        run = workspace.add_run(project.id, snapshot, include_data=False)
    except Exception:
        # The drift check itself must not depend on the UI being up.
        logger.exception("Evidently report not published")
        return None

    public_url = config.EVIDENTLY_PUBLIC_URL or config.EVIDENTLY_URL
    return run.url.replace(config.EVIDENTLY_URL, public_url, 1)
