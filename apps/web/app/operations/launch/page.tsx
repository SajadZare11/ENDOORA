import { Metadata } from "next";
import { ProductionLaunchOperationsDashboard } from "../../../components/operations/ProductionLaunchOperationsDashboard";

export const metadata: Metadata = {
  title: "بررسی سرویس‌ها و شواهد انتشار | ایندورا",
  robots: { index: false, follow: false },
};

export default function ProductionLaunchOperationsPage() {
  return <ProductionLaunchOperationsDashboard />;
}
