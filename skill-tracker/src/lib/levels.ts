export const LEVELS = [
  { value: 1, label: "เริ่มต้น" },
  { value: 2, label: "กำลังฝึก" },
  { value: 3, label: "ใช้ได้" },
  { value: 4, label: "ชำนาญ" },
  { value: 5, label: "เชี่ยวชาญ" },
] as const;

export function levelLabel(level: number): string {
  return LEVELS.find((item) => item.value === level)?.label ?? "ไม่ทราบระดับ";
}

export function isLevel(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;
}
