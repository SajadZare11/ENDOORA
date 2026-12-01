"use client";

import React from "react";
import { AdminGuard } from "./AdminGuard";
import { MasterAdminConsole } from "./MasterAdminConsole";

export function AdminPageClient() {
  return (
    <AdminGuard>
      {({ logout }) => <MasterAdminConsole onLogout={logout} />}
    </AdminGuard>
  );
}
