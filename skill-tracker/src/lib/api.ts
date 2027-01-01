import { requireIdentity, type VerifiedIdentity } from "../../cursor/identity";

export function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
}

export function error(message: string, status: number): Response {
  return json({ error: message }, status);
}

export async function requireViewer(
  request: Request,
): Promise<VerifiedIdentity | Response> {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  return identity;
}

export function ownerOf(identity: VerifiedIdentity) {
  return { sub: identity.sub, stage: identity.stage };
}
