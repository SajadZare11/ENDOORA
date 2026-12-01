import type { ReactNode } from "react";
import { AdminGuard } from "@/components/admin/AdminGuard";
import { PublicShell } from "@/components/marketing/PublicShell";

export default function AdminGroupLayout({ children }: { children: ReactNode }) {
  return (
    <PublicShell locale="fa" currentPath="/admin">
      <AdminGuard>{children}</AdminGuard>
    </PublicShell>
  );
}
