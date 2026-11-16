use axum::{extract::State, http::header::CONTENT_TYPE, response::IntoResponse};

use crate::app_state::AppState;

pub async fn metrics(State(app_state): State<AppState>) -> impl IntoResponse {
    (
        [(CONTENT_TYPE, "text/plain; version=0.0.4")],
        app_state.metrics.render(),
    )
}
