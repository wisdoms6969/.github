import { notFound } from "next/navigation";
import { SkillDetail } from "@/components/skill-detail";
import { getSkill, listProgress } from "@/lib/skills";
import { isUuid } from "@/lib/validate";
import { readViewer } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export default async function SkillPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const viewer = await readViewer();
  if (!viewer.verified) {
    return (
      <main className="mx-auto flex min-h-screen max-w-3xl items-center px-4">
        <p>ต้องเข้าสู่ระบบก่อนจึงจะเปิดสมุดสกิลได้</p>
      </main>
    );
  }

  const { id } = await params;
  if (!isUuid(id)) notFound();

  const owner = { sub: viewer.identity.sub, stage: viewer.identity.stage };
  const skill = await getSkill(owner, id);
  if (!skill) notFound();
  const progress = await listProgress(owner, id);

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-4 py-8 sm:px-6">
      <SkillDetail skill={skill} progress={progress} />
    </main>
  );
}
