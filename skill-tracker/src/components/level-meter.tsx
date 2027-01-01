import { levelLabel } from "@/lib/levels";

export function LevelMeter({
  current,
  target,
}: {
  current: number;
  target: number;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          ตอนนี้ {levelLabel(current)}
        </span>
        <span>เป้า {levelLabel(target)}</span>
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((step) => (
          <span
            key={step}
            className={`h-2 flex-1 rounded-full ${
              step <= current ? "bg-teal" : step <= target ? "bg-teal-soft" : "bg-line"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
