import type { VercelRequest } from "@vercel/node";
import { timingSafeEqual } from "node:crypto";

export interface ServerConfig {
  supabaseUrl: string;
  supabaseServiceRoleKey: string;
  syncKey: string;
  workspaceId: string;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

export function getServerConfig(): ServerConfig {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const syncKey = process.env.SYNC_KEY;
  const workspaceId = process.env.SYNC_WORKSPACE_ID ?? "personal";

  if (!supabaseUrl || !supabaseServiceRoleKey || !syncKey) {
    throw new ApiError(500, "同步服务还没有配置完成");
  }

  return { supabaseUrl, supabaseServiceRoleKey, syncKey, workspaceId };
}

export function requireSyncCode(req: VercelRequest, config = getServerConfig()): ServerConfig {
  const provided = readHeader(req, "x-sync-code");
  if (!provided || !safeEqual(provided, config.syncKey)) {
    throw new ApiError(401, "同步码不正确");
  }
  return config;
}

function readHeader(req: VercelRequest, name: string): string | null {
  const value = req.headers[name];
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) return false;
  return timingSafeEqual(leftBuffer, rightBuffer);
}
