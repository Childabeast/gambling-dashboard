import type { Request, Response, NextFunction } from "express";

export function extractApiKey(req: Request, includeBody = false): string | undefined {
  const authorization = req.header("authorization");
  const bearerToken = authorization?.toLowerCase().startsWith("bearer ")
    ? authorization.slice(7).trim()
    : undefined;
  const headerKey = req.header("x-api-key") ?? undefined;
  const bodyKey = includeBody && typeof req.body?.apiKey === "string" ? req.body.apiKey : undefined;

  return bearerToken || headerKey || bodyKey;
}

export function isValidApiKey(req: Request, includeBody = false): boolean {
  const expected = process.env.API_KEY;
  const provided = extractApiKey(req, includeBody);

  return Boolean(expected && provided && provided === expected);
}

export function requireApiKey(req: Request, res: Response, next: NextFunction) {
  if (!isValidApiKey(req)) {
    return res.status(401).json({
      success: false,
      error: "Missing or invalid API key."
    });
  }

  return next();
}
