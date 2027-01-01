import { error, json, ownerOf, requireViewer } from "@/lib/api";
import { isLevel } from "@/lib/levels";
import { countSkills, createSkill, listSkills } from "@/lib/skills";
import { cleanDate, cleanOptionalText, cleanText } from "@/lib/validate";

export async function GET(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const skills = await listSkills(ownerOf(identity));
  return json({ skills });
}

export async function POST(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return error("ข้อมูลไม่ถูกต้อง", 400);

  const name = cleanText(body.name, 80);
  const category = cleanOptionalText(body.category, 40);
  const goalNote = cleanOptionalText(body.goalNote, 280);
  const targetDate = cleanDate(body.targetDate);
  const currentLevel = body.currentLevel;
  const targetLevel = body.targetLevel;

  if (!name || category == null || goalNote == null || targetDate === undefined) {
    return error("ใส่ชื่อสกิลให้ถูกต้อง และตรวจหมวด เป้าหมาย กับวันที่อีกครั้ง", 400);
  }
  if (!isLevel(currentLevel) || !isLevel(targetLevel)) {
    return error("ระดับต้องอยู่ระหว่าง 1 ถึง 5", 400);
  }

  const owner = ownerOf(identity);
  if ((await countSkills(owner)) >= 100) {
    return error("เก็บสกิลได้สูงสุด 100 รายการ", 400);
  }

  const skill = await createSkill(owner, {
    name,
    category,
    currentLevel,
    targetLevel,
    goalNote,
    targetDate,
  });
  return json({ skill }, 201);
}
