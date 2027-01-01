"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LEVELS } from "@/lib/levels";

const empty = {
  name: "",
  category: "",
  currentLevel: 1,
  targetLevel: 3,
  goalNote: "",
  targetDate: "",
};

export function SkillForm() {
  const router = useRouter();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!form.name.trim()) {
      setSaved(false);
      setError("ใส่ชื่อสกิลก่อนบันทึก");
      return;
    }
    setPending(true);
    setError("");
    setSaved(false);
    const response = await fetch("/api/skills", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    setPending(false);
    if (!response.ok) {
      setError(data?.error ?? "บันทึกสกิลไม่สำเร็จ");
      return;
    }
    setForm(empty);
    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="min-w-0 overflow-hidden rounded-3xl border border-line bg-card p-5 shadow-sm">
      <h2 className="font-serif text-2xl">เพิ่มสกิล</h2>
      <p className="mt-1 text-sm text-muted">ตั้งชื่อ ระดับตอนนี้ และเป้าที่อยากไปถึง</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="grid min-w-0 gap-1 text-sm">
          ชื่อสกิล
          <input
            required
            maxLength={80}
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            className="w-full min-w-0 rounded-xl border border-line bg-white px-3 py-2"
            placeholder="เช่น พูดภาษาอังกฤษ"
          />
        </label>
        <label className="grid min-w-0 gap-1 text-sm">
          หมวด
          <input
            maxLength={40}
            value={form.category}
            onChange={(event) => setForm({ ...form, category: event.target.value })}
            className="w-full min-w-0 rounded-xl border border-line bg-white px-3 py-2"
            placeholder="เช่น ภาษา"
          />
        </label>
        <label className="grid min-w-0 gap-1 text-sm">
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
        <label className="grid min-w-0 gap-1 text-sm">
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
        <label className="grid min-w-0 gap-1 text-sm sm:col-span-2">
          เป้าหมาย
          <textarea
            maxLength={280}
            value={form.goalNote}
            onChange={(event) => setForm({ ...form, goalNote: event.target.value })}
            className="min-h-20 w-full min-w-0 rounded-xl border border-line bg-white px-3 py-2"
            placeholder="เช่น สั่งอาหารและถามทางได้โดยไม่ต้องแปล"
          />
        </label>
        <label className="grid min-w-0 gap-1 text-sm">
          วันที่ตั้งใจให้ถึงเป้า
          <input
            type="date"
            value={form.targetDate}
            onChange={(event) => setForm({ ...form, targetDate: event.target.value })}
            className="w-full min-w-0 rounded-xl border border-line bg-white px-3 py-2"
          />
        </label>
      </div>
      {error ? <p className="mt-3 text-sm text-clay">{error}</p> : null}
      {saved ? <p className="mt-3 text-sm text-teal">บันทึกสกิลแล้ว</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="mt-4 rounded-full bg-teal px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending ? "กำลังบันทึก..." : "บันทึกสกิล"}
      </button>
    </form>
  );
}
