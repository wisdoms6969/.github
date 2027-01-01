import { error, json, ownerOf, requireViewer } from "@/lib/api";
import { isLevel } from "@/lib/levels";
import { addProgress } from "@/lib/skills";
import { cleanDate, cleanText, isUuid, todayInBangkok } from "@/lib/validate";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!isUuid(id)) return error("ไม่พบสกิลนี้", 404);

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return error("ข้อมูลไม่ถูกต้อง", 400);

  const note = cleanText(body.note, 280);
  const practicedOn = cleanDate(body.practicedOn ?? todayInBangkok());
  if (!note || !practicedOn) return error("บันทึกสิ่งที่ฝึกและวันที่ให้ครบ", 400);
  if (!isLevel(body.level)) return error("ระดับต้องอยู่ระหว่าง 1 ถึง 5", 400);

  try {
    const result = await addProgress(ownerOf(identity), id, {
      level: body.level,
      note,
      practicedOn,
    });
    if (!result) return error("ไม่พบสกิลนี้", 404);
    return json(result, 201);
  } catch (caught) {
    if (caught instanceof Error && caught.message === "progress_limit") {
      return error("บันทึกความคืบหน้าได้สูงสุด 200 ครั้งต่อสกิล", 400);
    }
    throw caught;
  }
}
