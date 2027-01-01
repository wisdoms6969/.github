"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LevelMeter } from "@/components/level-meter";
import { LEVELS, levelLabel } from "@/lib/levels";
import type { ProgressEntry, Skill } from "@/lib/skills";

export function SkillDetail({
  skill,
  progress,
}: {
  skill: Skill;
  progress: ProgressEntry[];
}) {
  const [message, setMessage] = useState("");
  return (
    <SkillDetailBody
      key={`${skill.updated_at}-${skill.current_level}-${progress.length}`}
      skill={skill}
      progress={progress}
      message={message}
      onMessage={setMessage}
    />
  );
}

function SkillDetailBody({
  skill,
  progress,
  message,
  onMessage,
}: {
  skill: Skill;
  progress: ProgressEntry[];
  message: string;
  onMessage: (message: string) => void;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: skill.name,
    category: skill.category,
    currentLevel: skill.current_level,
    targetLevel: skill.target_level,
    goalNote: skill.goal_note,
    targetDate: skill.target_date ?? "",
  });
  const [entry, setEntry] = useState({
    level: skill.current_level,
    note: "",
    practicedOn: today(),
  });
  const [pending, setPending] = useState("");

  async function saveSkill(event: React.FormEvent) {
    event.preventDefault();
    setPending("skill");
    onMessage("");
    const response = await fetch(`/api/skills/${skill.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    setPending("");
    if (!response.ok) {
      onMessage(data?.error ?? "บันทึกไม่สำเร็จ");
      return;
    }
    onMessage("บันทึกสกิลแล้ว");
    router.refresh();
  }

  async function saveProgress(event: React.FormEvent) {
    event.preventDefault();
    setPending("progress");
    onMessage("");
    const response = await fetch(`/api/skills/${skill.id}/progress`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(entry),
    });
    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    setPending("");
    if (!response.ok) {
      onMessage(data?.error ?? "บันทึกความคืบหน้าไม่สำเร็จ");
      return;
    }
    setEntry({ ...entry, note: "" });
    setForm({ ...form, currentLevel: entry.level });
    onMessage("เพิ่มบันทึกแล้ว");
    router.refresh();
  }

  async function removeEntry(entryId: string) {
    if (!window.confirm("ลบบันทึกนี้?")) return;
    setPending(entryId);
    onMessage("");
    const response = await fetch(`/api/skills/${skill.id}/progress/${entryId}`, {
      method: "DELETE",
    });
    setPending("");
    if (!response.ok) {
      onMessage("ลบบันทึกไม่สำเร็จ");
      return;
    }
    onMessage("ลบบันทึกแล้ว");
    router.refresh();
  }

  async function removeSkill() {
    if (!window.confirm("ลบสกิลนี้และบันทึกทั้งหมด?")) return;
    setPending("delete");
    const response = await fetch(`/api/skills/${skill.id}`, { method: "DELETE" });
    setPending("");
    if (!response.ok) {
      onMessage("ลบสกิลไม่สำเร็จ");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link href="/" className="text-sm text-teal">
          กลับไปหน้าสมุดสกิล
        </Link>
        <button
          type="button"
          onClick={removeSkill}
          disabled={pending === "delete"}
          className="text-sm text-clay"
        >
          ลบสกิล
        </button>
      </div>
      {message ? (
        <div className="sticky top-0 z-10 bg-paper py-2">
          <p className="rounded-2xl bg-teal-soft px-4 py-3 text-sm text-teal shadow-sm" role="status">
            {message}
          </p>
        </div>
      ) : null}

      <section className="rounded-3xl border border-line bg-card p-5">
        <p className="text-sm text-muted">{skill.category || "ไม่มีหมวด"}</p>
        <h1 className="font-serif text-4xl">{skill.name}</h1>
        <div className="mt-4">
          <LevelMeter current={skill.current_level} target={skill.target_level} />
        </div>
        <p className="mt-3 text-sm text-muted">
          {skill.current_level >= skill.target_level
            ? "ถึงเป้าที่ตั้งไว้แล้ว"
            : `ยังห่างจากเป้า ${levelLabel(skill.target_level)}`}
        </p>
      </section>

      <form onSubmit={saveSkill} className="rounded-3xl border border-line bg-card p-5">
        <h2 className="font-serif text-2xl">แก้สกิลและเป้าหมาย</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm">
            ชื่อสกิล
            <input
              required
              maxLength={80}
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              className="w-full min-w-0 rounded-xl border border-line bg-white px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            หมวด
            <input
              maxLength={40}
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
              className="w-full min-w-0 rounded-xl border border-line bg-white px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            ระดับตอนนี้
            <select
              value={form.currentLevel}
              onChange={(event) => setForm({ ...form, currentLevel: Number(event.target.value) })}
              className="w-full min-w-0 rounded-xl border border-line bg-white px-3 py-2"
            >
              {LEVELS.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            ระดับเป้าหมาย
            <select
              value={form.targetLevel}
              onChange={(event) => setForm({ ...form, targetLevel: Number(event.target.value) })}
              className="w-full min-w-0 rounded-xl border border-line bg-white px-3 py-2"
            >
              {LEVELS.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm sm:col-span-2">
            เป้าหมาย
            <textarea
              maxLength={280}
              value={form.goalNote}
              onChange={(event) => setForm({ ...form, goalNote: event.target.value })}
              className="min-h-20 w-full min-w-0 rounded-xl border border-line bg-white px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            วันที่ตั้งใจให้ถึงเป้า
            <input
              type="date"
              value={form.targetDate}
              onChange={(event) => setForm({ ...form, targetDate: event.target.value })}
              className="w-full min-w-0 rounded-xl border border-line bg-white px-3 py-2"
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={pending === "skill"}
          className="mt-4 rounded-full bg-teal px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {pending === "skill" ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}
        </button>
      </form>

      <form onSubmit={saveProgress} className="rounded-3xl border border-line bg-card p-5">
        <h2 className="font-serif text-2xl">บันทึกความคืบหน้า</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm">
            ระดับหลังฝึก
            <select
              value={entry.level}
              onChange={(event) => setEntry({ ...entry, level: Number(event.target.value) })}
              className="w-full min-w-0 rounded-xl border border-line bg-white px-3 py-2"
            >
              {LEVELS.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            วันที่ฝึก
            <input
              type="date"
              required
              value={entry.practicedOn}
              onChange={(event) => setEntry({ ...entry, practicedOn: event.target.value })}
              className="w-full min-w-0 rounded-xl border border-line bg-white px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm sm:col-span-2">
            สิ่งที่ฝึก
            <textarea
              required
              maxLength={280}
              value={entry.note}
              onChange={(event) => setEntry({ ...entry, note: event.target.value })}
              className="min-h-20 w-full min-w-0 rounded-xl border border-line bg-white px-3 py-2"
              placeholder="เช่น ฝึกสนทนา 20 นาที"
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={pending === "progress"}
          className="mt-4 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {pending === "progress" ? "กำลังบันทึก..." : "เพิ่มบันทึก"}
        </button>
      </form>

      <section className="rounded-3xl border border-line bg-card p-5">
        <h2 className="font-serif text-2xl">บันทึกที่ผ่านมา</h2>
        {progress.length === 0 ? (
          <p className="mt-3 text-sm text-muted">ยังไม่มีบันทึกความคืบหน้า</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {progress.map((item) => (
              <li key={item.id} className="rounded-2xl border border-line px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{item.note}</p>
                    <p className="text-sm text-muted">
                      {formatDate(item.practiced_on)} · {levelLabel(item.level)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeEntry(item.id)}
                    disabled={pending === item.id}
                    className="text-sm text-clay"
                  >
                    ลบ
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

    </div>
  );
}

function today(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeZone: "Asia/Bangkok",
  }).format(new Date(`${value}T00:00:00+07:00`));
}
