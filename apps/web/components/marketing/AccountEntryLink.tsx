"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useRegistrationMode } from "../../lib/use-registration-mode";
import { endooraApi } from "../../lib/endoora-api";
import { accountPath, type PublicLocale } from "../../lib/public-site";

export type SessionAccount = {
  id?: string | number;
  email?: string;
  role: string;
  preferred_locale?: string;
};

export type SessionState =
  | { kind: "checking" }
  | { kind: "anonymous" }
  | { account: SessionAccount; kind: "authenticated" };

export function useAccountSession(enabled = true) {
  const [session, setSession] = useState<SessionState>({ kind: "checking" });

  useEffect(() => {
    if (!enabled) return;
    let active = true;

    void endooraApi<SessionAccount>("/auth/me/")
      .then((account) => {
        if (active) setSession({ account, kind: "authenticated" });
      })
      .catch(() => {
        if (active) setSession({ kind: "anonymous" });
      });

    return () => {
      active = false;
    };
  }, [enabled]);

  return [session, setSession] as const;
}

function panelPath(role: string): string {
  if (role === "administrator") return "/admin";
  if (role === "learner") return "/dashboard";
  if (role === "teacher") return "/teacher";
  return "/account";
}

export type AccountActionsProps = {
  locale: PublicLocale;
  primaryClassName?: string;
  secondaryClassName?: string;
  mobile?: boolean;
  session?: SessionState;
};

export function AccountActions({
  locale,
  primaryClassName,
  secondaryClassName,
  session: controlledSession,
}: AccountActionsProps) {
  const [fetchedSession] = useAccountSession(controlledSession === undefined);
  const session = controlledSession ?? fetchedSession;
  const isFa = locale === "fa";
  const registration = useRegistrationMode();
  const labels = {
    invite: isFa ? "ثبت‌نام با دعوت‌نامه" : "Join with invitation",
    closed: isFa ? "ثبت‌نام متوقف است" : "Registration paused",
    public: isFa ? "ثبت‌نام رایگان" : "Sign Up",
    loading: isFa ? "ثبت‌نام" : "Registration",
    error: isFa ? "وضعیت ثبت‌نام" : "Registration status",
  };

  if (session.kind === "checking") {
    return (
      <div
        className={primaryClassName}
        style={{ opacity: 0.5, pointerEvents: "none" }}
        aria-busy="true"
      >
        <span>{isFa ? "…" : "…"}</span>
      </div>
    );
  }

  if (session.kind === "authenticated") {
    return (
      <Link
        className={primaryClassName}
        data-auth-state="authenticated"
        href={panelPath(session.account.role)}
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={{ marginInlineEnd: "4px" }}
        >
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
        <span>{isFa ? "پنل کاربری" : "User panel"}</span>
      </Link>
    );
  }

  return (
    <>
      <Link
        className={secondaryClassName}
        data-auth-state="anonymous"
        href={accountPath(locale, "/auth/login")}
      >
        <span>{isFa ? "ورود" : "Log in"}</span>
      </Link>
      <Link
        className={primaryClassName}
        data-auth-state="anonymous"
        href={accountPath(locale, "/auth/register")}
      >
        <span>{labels[registration]}</span>
      </Link>
    </>
  );
}

export function AccountEntryLink({
  className,
  locale,
}: {
  className: string;
  locale: PublicLocale;
}) {
  return (
    <AccountActions
      locale={locale}
      primaryClassName={className}
      secondaryClassName={className}
    />
  );
}
