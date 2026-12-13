import { MaintenanceControl } from "@/components/admin/MaintenanceControl";

export const metadata = { title: "کنترل تعمیرات | Endoora", robots: { index: false } };

export default function MaintenanceOperationsPage() {
  return <main style={{ padding: "1rem" }}><MaintenanceControl /></main>;
}
