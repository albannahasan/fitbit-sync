# Fitbit Plus meal logger

The local `log_meal` MCP tool sends structured meal data to a Rust API that stores it in PostgreSQL. The API can also list saved meals. Authentication and Google Health sync are planned. Use the current development setup on a trusted local machine.

## Project layout

- [backend/](backend/) contains the Rust/Axum meal API, health checks, and Prometheus metrics.
- [mcp-server/](mcp-server/) contains the current Node MCP bridge. The intended architecture moves `/mcp` into the Rust service.
- [migrations/](migrations/) contains the PostgreSQL schema migrations.
- [Meal logger MVP](docs/plans/meal-logger-mvp.md) and [original backend design](docs/plans/backend-design.md) document the project milestones.
- [Shopping experiments](experiments/shopping/) contains the deferred wishlist roadmap and standalone H3 map demos.

## Run locally

From the repository root, create a local `.env` from `.env.example` on first setup. With Docker Compose, the SQLx CLI, Rust, and Node installed, run:

```sh
docker compose up -d postgres
sqlx migrate run
cargo run -p fitbit-mcp-backend
```

Once PostgreSQL is ready, migrations should complete before starting the API. In a second terminal at the repository root, start the bridge:

```sh
npm --prefix mcp-server ci
npm --prefix mcp-server start
```

The MCP endpoint is `http://localhost:8787/mcp`. The Rust API listens on port `3000` and exposes `GET /health/live`, `GET /health/ready`, `POST /meals`, `GET /meals`, and `GET /metrics`.

## Rust checks

```sh
cargo fmt --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```
