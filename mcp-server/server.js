import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

const PORT = Number(process.env.PORT ?? 8787);
const BACKEND_URL = process.env.BACKEND_URL ?? "http://127.0.0.1:3000";
const MCP_PATH = "/mcp";

function createMealServer() {
  const server = new McpServer({
    name: "fitbit-sync",
    version: "0.1.0",
  });

  server.registerTool(
    "log_meal",
    {
      title: "Log meal",
      description: "Save a meal to the user's food log.",
      inputSchema: {
        name: z.string().min(1),
        energy_kcal: z.number().int().min(1).max(20_000),
        eaten_at: z.string().datetime().optional(),
        meal_type: z
          .enum(["breakfast", "lunch", "dinner", "snack", "unknown"])
          .optional(),
        protein_g: z.number().nonnegative().optional(),
        carbohydrate_g: z.number().nonnegative().optional(),
        fat_g: z.number().nonnegative().optional(),
        fiber_g: z.number().nonnegative().optional(),
        confidence: z.number().min(0).max(1).optional(),
      },
    },
    async (input) => {
      const response = await fetch(`${BACKEND_URL}/meals`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...input,
          eaten_at: input.eaten_at ?? new Date().toISOString(),
          idempotency_key: randomUUID(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        return {
          isError: true,
          content: [
            { type: "text", text: result.message ?? "Could not log meal." },
          ],
        };
      }

      return {
        content: [{ type: "text", text: result.message }],
        structuredContent: result,
      };
    },
  );

  return server;
}

const httpServer = createServer(async (req, res) => {
  const url = new URL(
    req.url ?? "/",
    `http://${req.headers.host ?? "localhost"}`,
  );

  if (req.method === "OPTIONS" && url.pathname === MCP_PATH) {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, GET, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "content-type, mcp-session-id",
      "Access-Control-Expose-Headers": "Mcp-Session-Id",
    });
    res.end();
    return;
  }

  if (
    url.pathname !== MCP_PATH ||
    !["POST", "GET", "DELETE"].includes(req.method ?? "")
  ) {
    res.writeHead(404).end("Not Found");
    return;
  }

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id");

  const server = createMealServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res);
  } catch (error) {
    console.error("MCP request failed:", error);
    if (!res.headersSent) res.writeHead(500).end("Internal server error");
  }
});

httpServer.listen(PORT, () => {
  console.error(
    `Meal MCP server listening on http://localhost:${PORT}${MCP_PATH}`,
  );
});
