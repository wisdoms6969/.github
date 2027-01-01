import { error, json, ownerOf, requireViewer } from "@/lib/api";
import { isLevel } from "@/lib/levels";
import { deleteSkill, getSkill, listProgress, updateSkill } from "@/lib/skills";
import { cleanDate, cleanOptionalText, cleanText, isUuid } from "@/lib/validate";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!isUuid(id)) return error("ไม่พบสกิลนี้", 404);

  const owner = ownerOf(identity);
  const skill = await getSkill(owner, id);
  if (!skill) return error("ไม่พบสกิลนี้", 404);
  const progress = await listProgress(owner, id);
  return json({ skill, progress });
}

export async function PATCH(request: Request, context: RouteContext) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!isUuid(id)) return error("ไม่พบสกิลนี้", 404);

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return error("ข้อมูลไม่ถูกต้อง", 400);

  const name = cleanText(body.name, 80);
  const category = cleanOptionalText(body.category, 40);
  const goalNote = cleanOptionalText(body.goalNote, 280);
  const targetDate = cleanDate(body.targetDate);
  if (!name || category == null || goalNote == null || targetDate === undefined) {
    return error("ใส่ชื่อสกิลให้ถูกต้อง และตรวจหมวด เป้าหมาย กับวันที่อีกครั้ง", 400);
  }
  if (!isLevel(body.currentLevel) || !isLevel(body.targetLevel)) {
    return error("ระดับต้องอยู่ระหว่าง 1 ถึง 5", 400);
  }

  const skill = await updateSkill(ownerOf(identity), id, {
    name,
    category,
    currentLevel: body.currentLevel,
    targetLevel: body.targetLevel,
    goalNote,
    targetDate,
  });
  if (!skill) return error("ไม่พบสกิลนี้", 404);
  return json({ skill });
}

export async function DELETE(request: Request, context: RouteContext) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!isUuid(id)) return error("ไม่พบสกิลนี้", 404);
  const deleted = await deleteSkill(ownerOf(identity), id);
  if (!deleted) return error("ไม่พบสกิลนี้", 404);
  return json({ ok: true });
}
