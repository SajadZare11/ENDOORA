import { Suspense } from "react";
import { FullMock } from "@/components/ielts/FullMock";

export default function MockPage() {
  return <Suspense fallback={<p role="status">در حال بارگذاری…</p>}><FullMock /></Suspense>;
}
