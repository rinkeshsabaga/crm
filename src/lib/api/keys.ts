// src/lib/api/keys.ts
// API Key generation, validation, and rate-limiting
// SWAP: Replace rateLimitStore with Redis token-bucket (ioredis)

import { v4 as uuidv4 } from "uuid";
import type { ApiKey, ApiScope } from "@/lib/db/schema";
import {
  addApiKey,
  findApiKeyByPrefix,
  rateLimitStore,
  DEMO_TENANT_ID,
} from "@/lib/db/store";

const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
const DEFAULT_RATE_LIMIT = 100;

/* ─── Key Generation ─────────────────────────────────────────────────────── */

function generateSecureToken(): string {
  // In production: use crypto.getRandomValues for truly secure random bytes
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";
  for (let i = 0; i < 40; i++) {
    token += chars[Math.floor(Math.random() * chars.length)];
  }
  return token;
}

function hashKey(key: string): string {
  // SWAP: Use bcrypt or SHA-256 HMAC in production
  // Simple reversible mock for demo purposes
  return Buffer.from(key).toString("base64");
}

export interface GenerateKeyResult {
  apiKey: ApiKey;
  plaintext: string; // Only returned once at creation
}

export function generateApiKey(
  tenantId: string,
  name: string,
  scope: ApiScope,
  expiresInDays?: number
): GenerateKeyResult {
  const rawToken = generateSecureToken();
  const plaintext = `crm_live_${rawToken}`;
  const prefix = `crm_live_${rawToken.slice(0, 8)}`;

  const apiKey: ApiKey = {
    id: uuidv4(),
    tenant_id: tenantId,
    name,
    key_hash: hashKey(plaintext),
    key_prefix: prefix,
    scope,
    is_active: true,
    usage_count: 0,
    rate_limit: DEFAULT_RATE_LIMIT,
    expires_at: expiresInDays
      ? new Date(Date.now() + expiresInDays * 86400_000).toISOString()
      : undefined,
    created_at: new Date().toISOString(),
  };

  addApiKey(apiKey);
  return { apiKey, plaintext };
}

/* ─── Validation ─────────────────────────────────────────────────────────── */

export interface ValidationResult {
  valid: boolean;
  scope?: ApiScope;
  tenantId?: string;
  keyId?: string;
  error?: string;
  rateLimit?: {
    limit: number;
    remaining: number;
    resetAt: number;
  };
}

export function validateApiKey(token: string): ValidationResult {
  if (!token.startsWith("crm_live_")) {
    return { valid: false, error: "Invalid key format" };
  }

  const prefix = token.slice(0, 17); // "crm_live_" + 8 chars
  const storedKey = findApiKeyByPrefix(prefix);

  if (!storedKey) {
    return { valid: false, error: "API key not found" };
  }

  if (!storedKey.is_active) {
    return { valid: false, error: "API key has been revoked" };
  }

  if (storedKey.expires_at && new Date(storedKey.expires_at) < new Date()) {
    return { valid: false, error: "API key has expired" };
  }

  // Verify hash
  if (hashKey(token) !== storedKey.key_hash) {
    return { valid: false, error: "Invalid API key" };
  }

  // Check rate limit
  const rlResult = checkRateLimit(storedKey.id, storedKey.rate_limit);
  if (!rlResult.allowed) {
    return {
      valid: false,
      error: "Rate limit exceeded",
      rateLimit: rlResult,
    };
  }

  // Increment usage
  storedKey.usage_count++;
  storedKey.last_used_at = new Date().toISOString();

  return {
    valid: true,
    scope: storedKey.scope,
    tenantId: storedKey.tenant_id,
    keyId: storedKey.id,
    rateLimit: rlResult,
  };
}

/* ─── Scope Authorization ────────────────────────────────────────────────── */

export type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

export function isAuthorized(scope: ApiScope | undefined, method: HttpMethod): boolean {
  if (!scope) return false;
  switch (scope) {
    case "lead:read":
      return method === "GET";
    case "lead:write":
      return ["POST", "PATCH", "PUT", "DELETE"].includes(method);
    case "lead:read/write":
      return true;
    default:
      return false;
  }
}

/* ─── Rate Limiting (Token Bucket) ──────────────────────────────────────── */
// SWAP: Replace with Redis:
//   const pipeline = redis.pipeline();
//   pipeline.incr(key); pipeline.expire(key, 60);
//   const [count] = await pipeline.exec();

interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

function checkRateLimit(keyId: string, limit: number): RateLimitResult {
  const now = Date.now();
  const entry = rateLimitStore.get(keyId);

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(keyId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, limit, remaining: limit - 1, resetAt: now + RATE_LIMIT_WINDOW_MS };
  }

  if (entry.count >= limit) {
    return { allowed: false, limit, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count++;
  return { allowed: true, limit, remaining: limit - entry.count, resetAt: entry.resetAt };
}
