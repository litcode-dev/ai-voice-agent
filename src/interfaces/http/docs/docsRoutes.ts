import { Hono } from "hono";
import { swaggerUI } from "@hono/swagger-ui";
import { openApiSpec } from "./openApiSpec.js";

export function docsRoutes() {
  const app = new Hono();

  // Serve the raw OpenAPI JSON spec
  app.get("/openapi.json", (c) => c.json(openApiSpec));

  // Serve Swagger UI at /docs
  app.get(
    "/",
    swaggerUI({ url: "/docs/openapi.json" }),
  );

  return app;
}
