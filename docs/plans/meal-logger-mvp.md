# Fitbit Sync MVP Plan

## Goal

Log meals from ChatGPT into PostgreSQL through an MCP tool.

```text
ChatGPT -> public MCP endpoint -> MCP bridge -> Rust API -> PostgreSQL
```

## Current status

- Rust Axum backend can create and list meals.
- PostgreSQL migrations run locally with Docker Compose.
- The local MCP server exposes `log_meal`.
- An MCP tool call has successfully saved a test meal in PostgreSQL.

## Phase 1: Local development

Run these services locally:

- PostgreSQL: Docker Compose.
- Rust backend: `cargo run -p fitbit-mcp-backend`.
- MCP bridge: `cd mcp-server; npm start`.

The MCP endpoint is `http://localhost:8787/mcp`.

## Phase 2: Connect ChatGPT during development

1. Add simple authentication to the MCP endpoint before exposing it publicly.
2. Run a Cloudflare Tunnel to `http://localhost:8787`.
3. Use the tunnel's public HTTPS URL plus `/mcp` in ChatGPT's custom MCP connection.
4. Test `log_meal` from a ChatGPT conversation.

This costs €0, but the PC and both local servers must be running.

## Phase 3: Dockerize the app

Create Dockerfiles for:

- `backend`: Rust Axum API.
- `mcp-server`: Node MCP bridge.

Extend Docker Compose so one command starts:

- PostgreSQL.
- Rust backend.
- MCP server.

Keep PostgreSQL and the Rust API private. Only the MCP server should receive public traffic.

## Phase 4: Always-on hosting under €3/month

Deploy the Docker Compose stack to an Oracle Cloud Always Free VM.

1. Create an Always Free VM in the home region.
2. Install Docker and Docker Compose.
3. Copy deployment secrets to the VM; never commit them.
4. Start the Compose stack.
5. Run a named Cloudflare Tunnel on the VM, routing a public HTTPS hostname to the MCP server.
6. Configure the public MCP URL in ChatGPT.

Target monthly hosting cost: €0, within the €3 limit.

## Later, not required for the first usable version

- Real user authentication instead of the `local-dev-user` placeholder.
- `GET /meals/{meal_id}`.
- Full cursor-pagination testing and refinements.
- Android Health Connect companion app.
- Monitoring, backups, and production-grade secret management.
