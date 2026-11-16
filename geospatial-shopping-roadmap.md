# Geospatial shopping roadmap

Status: postponed until the meal logger, MCP deployment, and telemetry basics are stable.

## User goal

Given a clothing item or wishlist, find relevant physical shops near the user and identify shops that are likely to match several wishlist items.

Example: "I want this black rain jacket. Are any other items on my wishlist nearby too?"

## First version

1. Store wishlist items: name, category, size, colour, optional brand.
2. Receive an explicitly supplied latitude and longitude from the MCP tool.
3. Use Google Places API (New) to find nearby clothing stores.
4. Rank results by distance, shop type, opening hours, and likely category/brand match.
5. Return shop names, addresses, distances, and map links.

The first version recommends likely shops only. It must not claim live in-store stock.

## Technology choices

- Google Places API (New): nearby clothing-store discovery.
- PostgreSQL + PostGIS: later cache known shops and perform nearby/nearest queries.
- H3: later optimisation for grouping and caching many shops by hexagonal geographic cells.

## Important boundaries

- Location is optional and must be passed explicitly to our tool; do not assume ChatGPT forwards precise coordinates automatically.
- Do not place precise coordinates, wishlist contents, IDs, or tokens in telemetry labels/logs.
- Real-time product availability needs an approved retailer integration; Maps alone cannot provide it.
