"use client";

import React from "react";
import Link from "next/link";

interface AdminPreviewUnavailableBannerProps {
  title: string;
  description?: string;
  errorMessage?: string | null;
  operationsHref?: string;
  operationsLabel?: string;
}

export function AdminPreviewUnavailableBanner({
  title,
  description,
  errorMessage,
  operationsHref,
  operationsLabel,
}: AdminPreviewUnavailableBannerProps) {
  return (
    <div
      dir="rtl"
      style={{
        padding: "var(--space-6, 1.5rem)",
        borderRadius: "var(--radius-lg, 14px)",
        border: "1px solid var(--color-border, rgba(148, 163, 184, 0.25))",
        background: "var(--color-surface-elevated, rgba(15, 23, 42, 0.04))",
        display: "grid",
        gap: "var(--space-3, 0.75rem)",
        maxWidth: "780px",
        margin: "var(--space-4, 1rem) auto",
      }}
    >
      <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 700 }}>{title}</h3>
      <p style={{ margin: 0, lineHeight: 1.7, opacity: 0.9 }}>
        {description ||
          "این پنل آزمایشی روی داده‌های نمونه محلی غیرفعال شده است تا در محیط تولید هیچ اطلاعات ساختگی نمایش داده نشود. برای مدیریت واقعی این بخش از کنسول‌های عملیات متصل به Django استفاده کنید."}
      </p>
      {errorMessage && (
        <p
          style={{
            margin: 0,
            fontSize: "0.85rem",
            color: "var(--color-danger, #dc2626)",
            fontWeight: 600,
          }}
        >
          جزئیات وضعیت: {errorMessage}
        </p>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.25rem" }}>
        {operationsHref && operationsLabel && (
          <Link
            href={operationsHref}
            style={{
              padding: "0.55rem 1rem",
              borderRadius: "8px",
              background: "var(--color-primary, #2563eb)",
              color: "#ffffff",
              textDecoration: "none",
              fontWeight: 600,
              fontSize: "0.9rem",
            }}
          >
            {operationsLabel}
          </Link>
        )}
        <Link
          href="/operations/launch"
          style={{
            padding: "0.55rem 1rem",
            borderRadius: "8px",
            border: "1px solid var(--color-border, rgba(148, 163, 184, 0.4))",
            textDecoration: "none",
            fontWeight: 600,
            fontSize: "0.9rem",
          }}
        >
          چک‌لیست آمادگی عملیات و لانچ
        </Link>
      </div>
    </div>
  );
}
