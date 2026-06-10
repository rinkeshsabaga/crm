// src/app/api/developer/keys/route.ts
import { NextRequest, NextResponse } from "next/server";
import { generateApiKey } from "@/lib/api/keys";
import { getApiKeys, revokeApiKey, DEMO_TENANT_ID } from "@/lib/db/store";
import type { ApiScope } from "@/lib/db/schema";

const TENANT_ID = DEMO_TENANT_ID;

export async function GET() {
  const keys = getApiKeys(TENANT_ID).map((k) => ({
    id: k.id,
    name: k.name,
    key_prefix: k.key_prefix,
    scope: k.scope,
    is_active: k.is_active,
    usage_count: k.usage_count,
    expires_at: k.expires_at,
    last_used_at: k.last_used_at,
    created_at: k.created_at,
  }));
  return NextResponse.json({ data: keys });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, scope, expiresInDays } = body as {
    name: string;
    scope: ApiScope;
    expiresInDays?: number;
  };

  if (!name || !scope) {
    return NextResponse.json({ error: "name and scope are required" }, { status: 422 });
  }

  const validScopes: ApiScope[] = ["lead:read", "lead:write", "lead:read/write"];
  if (!validScopes.includes(scope)) {
    return NextResponse.json({ error: "Invalid scope" }, { status: 422 });
  }

  const result = generateApiKey(TENANT_ID, name, scope, expiresInDays);

  return NextResponse.json({
    data: {
      id: result.apiKey.id,
      name: result.apiKey.name,
      plaintext: result.plaintext, // Only returned once
      key_prefix: result.apiKey.key_prefix,
      scope: result.apiKey.scope,
      expires_at: result.apiKey.expires_at,
      created_at: result.apiKey.created_at,
    },
    message: "Store this key securely — it will not be shown again.",
  }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const keyId = searchParams.get("id");
  if (!keyId) return NextResponse.json({ error: "id required" }, { status: 400 });

  const revoked = revokeApiKey(TENANT_ID, keyId);
  if (!revoked) return NextResponse.json({ error: "Key not found" }, { status: 404 });

  return NextResponse.json({ message: "API key revoked" });
}
