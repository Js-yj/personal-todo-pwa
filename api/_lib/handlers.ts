import type { VercelRequest, VercelResponse } from "@vercel/node";
import { ApiError } from "./config";

export function sendJson<T>(res: VercelResponse, status: number, body: T): void {
  res.status(status).json(body);
}

export function sendNoContent(res: VercelResponse): void {
  res.status(204).end();
}

export function methodNotAllowed(res: VercelResponse): void {
  sendJson(res, 405, { error: "请求方法不支持" });
}

export function handleApiError(res: VercelResponse, error: unknown): void {
  if (error instanceof ApiError) {
    sendJson(res, error.status, { error: error.message });
    return;
  }

  const message = error instanceof Error ? error.message : "同步服务出错";
  sendJson(res, 500, { error: message });
}

export function readJson<T extends Record<string, unknown>>(req: VercelRequest): T {
  if (!req.body) return {} as T;
  if (typeof req.body === "string") return JSON.parse(req.body) as T;
  return req.body as T;
}

export function readQueryString(req: VercelRequest, key: string): string | null {
  const value = req.query[key];
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}
