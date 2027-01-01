import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center gap-3 px-4">
      <p className="text-sm text-muted">สมุดสกิล</p>
      <h1 className="font-serif text-3xl">ไม่พบหน้านี้</h1>
      <p className="text-muted">สกิลนี้อาจถูกลบไปแล้ว หรือลิงก์ไม่ถูกต้อง</p>
      <Link href="/" className="text-teal">
        กลับไปหน้าสมุดสกิล
      </Link>
    </main>
  );
}
