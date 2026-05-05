import { ZodError } from "zod";
import type { ErrorHandler } from "hono";
import { AppError } from "../../../shared/errors/AppError.js";
import { logger } from "../../../shared/utils/logger.js";

export const errorHandler: ErrorHandler = (error, c) => {
  if (error instanceof ZodError) {
    return c.json({ error: "Validation failed", details: error.flatten() }, 400);
  }

  if (error instanceof AppError) {
    return c.json({ error: error.message, code: error.code }, error.statusCode as never);
  }

  logger.error({ error }, "Unhandled request error");
  return c.json({ error: "Internal server error" }, 500);
};
