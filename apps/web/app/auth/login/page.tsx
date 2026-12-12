"use client";
import { useJourneyLocale } from "@/lib/journey-locale";

import { getReturnPath } from "@/lib/return-path";
import Link from "next/link";
import { FormEvent, useState, useSyncExternalStore } from "react";

import { AuthShell } from "../../../components/auth/AuthShell";
import { PasswordField } from "../../../components/auth/PasswordField";
import { Button, Input } from "@endoora/ui";
import styles from "../../../components/auth/auth.module.css";
import { setActiveUserId } from "../../../lib/client-storage";
import {
  apiErrorMessages,
  endooraApi,
  type EndooraLocale,
} from "../../../lib/endoora-api";

type LoginResponse = {
  id: string;
  email: string;
  role: string;
  preferred_locale: EndooraLocale;
};

const copy = {
  fa: {
    title: "ورود به ایندورا",
    description:
      "برای ادامه مسیر یادگیری یا تدریس وارد حساب خود شوید.",
    email: "ایمیل",
    password: "رمز عبور",
    submit: "ورود امن",
    submitting: "در حال ورود…",
    requiredEmail: "ایمیل را وارد کنید.",
    requiredPassword: "رمز عبور را وارد کنید.",
    showPassword: "نمایش رمز عبور",
    hidePassword: "پنهان کردن رمز عبور",
    errorTitle: "ورود انجام نشد",
    successTitle: "با موفقیت وارد شدید.",
    successBody:
      "حساب شما شناسایی شد و جلسه ورود فعال است.",
    forgot: "رمز عبور را فراموش کرده‌اید؟",
    create: "حساب ندارید؟",
    register: "ساخت حساب",
  },

  en: {
    title: "Log in to Endoora",
    description:
      "Sign in to continue learning or teaching.",
    email: "Email",
    password: "Password",
    submit: "Secure login",
    submitting: "Signing in…",
    requiredEmail: "Enter your email address.",
    requiredPassword: "Enter your password.",
    showPassword: "Show password",
    hidePassword: "Hide password",
    errorTitle: "Login failed",
    successTitle: "You are signed in.",
    successBody:
      "Your account was recognised and your session is active.",
    forgot: "Forgot your password?",
    create: "Don't have an account?",
    register: "Create account",
  },
} as const;

// Keep the form inert until React can handle a submit on a slow connection.
const subscribeToHydration = () => () => {};
export default function LoginPage() {
  const interactive = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const { locale, setLocale, accountHref } = useJourneyLocale();

  const [email, setEmail] =
    useState("");
  const [password, setPassword] =
    useState("");

  const [errors, setErrors] = useState<
    string[]
  >([]);

  const [submitting, setSubmitting] =
    useState(false);
  const [loggedIn, setLoggedIn] =
    useState(false);

  const t = copy[locale];

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const nextErrors: string[] = [];

    if (!email.trim()) {
      nextErrors.push(t.requiredEmail);
    }

    if (!password) {
      nextErrors.push(t.requiredPassword);
    }

    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors([]);
    setSubmitting(true);

    try {
      const response = await endooraApi<LoginResponse>(
        "/auth/login/",
        {
          method: "POST",
          json: {
            email: email.trim(),
            password,
          },
        },
      );

      setLoggedIn(true);
      if (response?.id) {
        setActiveUserId(response.id);
      }
      const destination = response?.role === "teacher" ? "/teacher" : "/dashboard";
      window.location.href = getReturnPath(destination);
    } catch (error) {
      setErrors(
        apiErrorMessages(error, locale),
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loggedIn) {
    return (
      <AuthShell
        locale={locale}
        onLocaleChange={setLocale}
        title={t.successTitle}
        showScene={false}
        description={t.successBody}
        footer={
          <Link href="/dashboard">
            {locale === "fa"
              ? "ورود به داشبورد"
              : "Continue to dashboard"}
          </Link>
        }
      >
        <div
          className="endoora-status-message endoora-status-message--success"
          role="status"
        >
          <strong>{t.successTitle}</strong>
          <span>{t.successBody}</span>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      locale={locale}
      onLocaleChange={setLocale}
      title={t.title}
      showScene={false}
      description={t.description}
      footer={
        <>
          {t.create}{" "}
          <Link href={accountHref("/auth/register")}>
            {t.register}
          </Link>
        </>
      }
    >
      <form
        method="post"
        className={styles.form}
        onSubmit={handleSubmit}
        noValidate
      >
        {errors.length > 0 ? (
          <div
            className="endoora-error-summary"
            role="alert"
            aria-labelledby="login-error-title"
          >
            <h3 id="login-error-title">
              {t.errorTitle}
            </h3>

            <ul>
              {errors.map((message, index) => (
                <li key={`${message}-${index}`}>
                  {message}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <fieldset disabled={!interactive} style={{border: 0, padding: 0, margin: 0, minWidth: 0}}>
        <div className="endoora-field">
          <label
            className="endoora-field__label"
            htmlFor="login-email"
          >
            {t.email}
          </label>

          <Input
            id="login-email"
            type="email"
            name="email"
            autoComplete="email"
            className={styles.ltrInput}
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
          />
        </div>

        <PasswordField
          id="login-password"
          name="password"
          label={t.password}
          showLabel={t.showPassword}
          hideLabel={t.hidePassword}
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        <div className={styles.actions}>
          <Button
            type="submit"
            variant="primary"
            loading={submitting}
            disabled={!interactive || submitting}
          >
            {submitting
              ? t.submitting
              : t.submit}
          </Button>
        </div>

        </fieldset>
        <div className={styles.secondaryLinks}>
          <Link href={accountHref("/auth/forgot-password")}>
            {t.forgot}
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}
