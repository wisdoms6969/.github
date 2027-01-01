import Link from "next/link";
import { Suspense } from "react";
import { LevelMeter } from "@/components/level-meter";
import { SkillForm } from "@/components/skill-form";
import { levelLabel } from "@/lib/levels";
import { listSkills } from "@/lib/skills";
import { readViewer } from "@/lib/viewer";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-8 text-muted">
          กำลังเปิดสมุดสกิล...
        </main>
      }
    >
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const viewer = await readViewer();
  if (!viewer.verified) {
    return (
      <main className="mx-auto flex min-h-screen max-w-3xl items-center px-4">
        <p>ต้องเข้าสู่ระบบก่อนจึงจะเปิดสมุดสกิลได้</p>
      </main>
    );
  }

  const skills = await listSkills({
    sub: viewer.identity.sub,
    stage: viewer.identity.stage,
  });
  const reached = skills.filter((skill) => skill.current_level >= skill.target_level).length;

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-8 sm:px-6">
      <header className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted">สมุดของ {viewer.label}</p>
          <h1 className="font-serif text-4xl tracking-tight">สมุดสกิล</h1>
          <p className="mt-2 max-w-xl text-muted">
            เพิ่มสกิลที่อยากฝึก ตั้งเป้า แล้วบันทึกทุกครั้งที่ฝึกจนเห็นความคืบหน้า
          </p>
        </div>
        <div className="flex gap-3 text-sm">
          <div className="rounded-2xl border border-line bg-card px-4 py-3">
            <p className="text-muted">สกิลทั้งหมด</p>
            <p className="text-2xl font-semibold">{skills.length}</p>
          </div>
          <div className="rounded-2xl border border-line bg-card px-4 py-3">
            <p className="text-muted">ถึงเป้าแล้ว</p>
            <p className="text-2xl font-semibold">{reached}</p>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <SkillForm />
        <section className="space-y-3">
          {skills.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-line bg-card/70 p-8 text-muted">
              ยังไม่มีสกิล เพิ่มรายการแรกทางซ้าย หรือด้านบนถ้าเปิดบนมือถือ
            </div>
          ) : (
            skills.map((skill) => (
              <Link
                key={skill.id}
                href={`/skills/${skill.id}`}
                className="block rounded-3xl border border-line bg-card p-5 shadow-sm transition hover:-translate-y-0.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold">{skill.name}</h2>
                    <p className="text-sm text-muted">
                      {skill.category || "ไม่มีหมวด"}
                      {skill.current_level >= skill.target_level ? " · ถึงเป้าแล้ว" : ""}
                    </p>
                  </div>
                  <span className="rounded-full bg-teal-soft px-3 py-1 text-sm text-teal">
                    {levelLabel(skill.current_level)}
                  </span>
                </div>
                <div className="mt-4">
                  <LevelMeter current={skill.current_level} target={skill.target_level} />
                </div>
                {skill.goal_note ? <p className="mt-3 text-sm">{skill.goal_note}</p> : null}
                <p className="mt-3 text-sm text-muted">
                  บันทึกแล้ว {skill.progress_count} ครั้ง
                  {skill.last_practiced ? ` · ฝึกล่าสุด ${formatDate(skill.last_practiced)}` : ""}
                  {skill.target_date ? ` · เป้าภายใน ${formatDate(skill.target_date)}` : ""}
                </p>
              </Link>
            ))
          )}
        </section>
      </div>
    </main>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeZone: "Asia/Bangkok",
  }).format(new Date(`${value}T00:00:00+07:00`));
}
