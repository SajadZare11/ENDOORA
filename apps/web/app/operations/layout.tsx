import type { ReactNode } from "react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { PublicShell } from "@/components/marketing/PublicShell";

export default function OperationsLayout({ children }: { children: ReactNode }) {
  return (
    <PublicShell locale="fa" currentPath="/operations">
      <AdminGuard>{children}</AdminGuard>
    </PublicShell>
  );
}
