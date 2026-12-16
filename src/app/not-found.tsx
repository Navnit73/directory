import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="stamp">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">This page does not exist</h1>
      <Link href="/" className="btn-quiet mt-6">Back to today’s launches</Link>
    </div>
  );
}
