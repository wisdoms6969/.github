import { headers } from "next/headers";
import { getIdentity, type VerifiedIdentity } from "../../cursor/identity";

export async function readViewer(): Promise<
  | { verified: true; identity: VerifiedIdentity; label: string }
  | { verified: false }
> {
  const identity = await getIdentity(await headers());
  if (!identity.verified) return { verified: false };
  const label =
    identity.kind === "person"
      ? identity.name.trim() || "คุณ"
      : identity.name.trim() || "ผู้เรียกอัตโนมัติ";
  return { verified: true, identity, label };
}
