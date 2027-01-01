import { error, json, ownerOf, requireViewer } from "@/lib/api";
import { deleteProgress } from "@/lib/skills";
import { isUuid } from "@/lib/validate";

type RouteContext = { params: Promise<{ id: string; entryId: string }> };

export async function DELETE(request: Request, context: RouteContext) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const { id, entryId } = await context.params;
  if (!isUuid(id) || !isUuid(entryId)) return error("ไม่พบบันทึกนี้", 404);
  const deleted = await deleteProgress(ownerOf(identity), id, entryId);
  if (!deleted) return error("ไม่พบบันทึกนี้", 404);
  return json({ ok: true });
}
