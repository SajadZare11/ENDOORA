import { fetchAndSolvePow, requiresPowForPath } from "./pow";

export type EndooraLocale = "fa" | "en";

type JsonObject = Record<string, unknown>;

type ApiRequestOptions = RequestInit & {
  json?: unknown;
};

export class EndooraApiError extends Error {
  readonly status: number;
  readonly data: unknown;

  readonly retryAfterSeconds: number | null;

  constructor(status: number, data: unknown, retryAfter: string | null = null) {
    super(`Endoora API request failed with status ${status}.`);
    this.name = "EndooraApiError";
    this.status = status;
    this.data = data;
    this.retryAfterSeconds = retryAfter && /^\d+$/.test(retryAfter) ? Number(retryAfter) : null;
  }
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function parseResponse(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";

  if (response.status === 204) {
    return null;
  }

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}

export async function fetchCsrfToken(): Promise<string> {
  const response = await fetch("/backend/api/auth/csrf/", {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  const data = await parseResponse(response);

  if (!response.ok || !isObject(data) || typeof data.csrf_token !== "string") {
    throw new EndooraApiError(response.status, data, response.headers.get("Retry-After"));
  }

  return data.csrf_token;
}

function isMutatingMethod(method: string): boolean {
  return !["GET", "HEAD", "OPTIONS"].includes(method);
}

/**
 * Wrapper around native fetch() for same-origin routes (including Next.js /api/admin/*
 * and direct /api/* calls) that ensures credentials and X-CSRFToken are included
 * on all mutating requests.
 */
export async function endooraWithCsrf(
  input: RequestInfo | URL,
  options: RequestInit = {},
): Promise<Response> {
  const method = (options.method ?? "GET").toUpperCase();
  const headers = new Headers(options.headers);
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }
  if (isMutatingMethod(method) && !headers.has("X-CSRFToken")) {
    const csrfToken = await fetchCsrfToken();
    headers.set("X-CSRFToken", csrfToken);
  }
  const targetUrl = typeof input === "string" ? input : input instanceof URL ? input.pathname : input.url;
  if (requiresPowForPath(targetUrl, method) && !headers.has("X-Endoora-PoW")) {
    const powToken = await fetchAndSolvePow();
    if (powToken) {
      headers.set("X-Endoora-PoW", powToken);
    }
  }
  return fetch(input, {
    ...options,
    method,
    headers,
    credentials: "include",
    cache: options.cache ?? "no-store",
  });
}

export async function endooraFetch(
  path: string,
  options: ApiRequestOptions = {},
): Promise<Response> {
  const method = (options.method ?? "GET").toUpperCase();

  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  let body = options.body;

  if (options.json !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(options.json);
  }

  if (isMutatingMethod(method)) {
    const csrfToken = await fetchCsrfToken();
    headers.set("X-CSRFToken", csrfToken);
  }

  const normalizedPath = path.startsWith("/api/")
    ? path.slice(4)
    : path.startsWith("/")
      ? path
      : `/${path}`;

  if (requiresPowForPath(normalizedPath, method) && !headers.has("X-Endoora-PoW")) {
    const powToken = await fetchAndSolvePow();
    if (powToken) {
      headers.set("X-Endoora-PoW", powToken);
    }
  }

  return fetch(`/backend/api${normalizedPath}`, {
    ...options,
    method,
    headers,
    body,
    credentials: "include",
    cache: "no-store",
  });

}

export async function endooraApi<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const response = await endooraFetch(path, options);
  const data = await parseResponse(response);

  if (!response.ok) {
    throw new EndooraApiError(response.status, data, response.headers.get("Retry-After"));
  }

  return data as T;
}

export function assessmentPauseMessage(error: unknown, locale: EndooraLocale): string | null {
  if (!(error instanceof EndooraApiError) || error.status !== 503 ||
      !isObject(error.data) || error.data.code !== "maintenance") return null;
  return locale === "fa"
    ? "به دلیل تعمیرات، شروع فعالیت جدید موقتاً متوقف است. این درخواست از تعداد دفعات مجاز شما کم نکرد. پس از پایان تعمیرات دوباره تلاش کنید."
    : "New attempts are paused for maintenance. This request did not use an attempt. Try again after maintenance.";
}

export function apiErrorMessages(
  error: unknown,
  locale: EndooraLocale,
): string[] {
  if (!(error instanceof EndooraApiError)) {
    return [
      locale === "fa"
        ? "ارتباط با سرور انجام نشد. دوباره تلاش کنید."
        : "Could not reach the server. Please try again.",
    ];
  }

  if (!isObject(error.data)) {
    return [
      locale === "fa"
        ? "درخواست انجام نشد. دوباره تلاش کنید."
        : "The request could not be completed. Please try again.",
    ];
  }

  const bilingualKey = locale === "fa" ? "message_fa" : "message_en";
  const bilingualMessage = error.data[bilingualKey];

  if (typeof bilingualMessage === "string") {
    return [bilingualMessage];
  }

  const ignoredKeys = new Set([
    "code",
    "message_fa",
    "message_en",
  ]);

  const localizedFieldFallbacks: Record<string, Record<EndooraLocale, string>> = {
    email: {
      fa: "ایمیل واردشده معتبر نیست یا قبلاً استفاده شده است.",
      en: "The email address is invalid or already in use.",
    },
    password: {
      fa: "رمز عبور با الزامات امنیتی Endoora هماهنگ نیست.",
      en: "The password does not meet Endoora's security requirements.",
    },
    new_password: {
      fa: "رمز عبور جدید با الزامات امنیتی Endoora هماهنگ نیست.",
      en: "The new password does not meet Endoora's security requirements.",
    },
    role: {
      fa: "نقش حساب انتخاب‌شده معتبر نیست.",
      en: "The selected account role is not valid.",
    },
    preferred_locale: {
      fa: "زبان رابط انتخاب‌شده معتبر نیست.",
      en: "The selected interface language is not valid.",
    },
    accept_terms: {
      fa: "پذیرش شرایط استفاده الزامی است.",
      en: "You must accept the Terms of Use.",
    },
    accept_privacy: {
      fa: "پذیرش سیاست حریم خصوصی الزامی است.",
      en: "You must accept the Privacy Policy.",
    },
    phone: {
      fa: "شماره موبایل ایران معتبر نیست.",
      en: "Enter a valid Iranian mobile number.",
    },
    timezone: {
      fa: "منطقه زمانی انتخاب‌شده معتبر نیست.",
      en: "The selected timezone is not valid.",
    },
    draft_data: {
      fa: "اطلاعات ذخیره موقت معتبر نیست یا شامل داده حساس است.",
      en: "The saved draft is invalid or contains sensitive data.",
    },
  };

  const messages: string[] = [];

  for (const [field, value] of Object.entries(error.data)) {
    if (ignoredKeys.has(field)) {
      continue;
    }

    if (Array.isArray(value)) {
      const localizedFallback = localizedFieldFallbacks[field]?.[locale];

      if (localizedFallback) {
        messages.push(localizedFallback);
        continue;
      }

      for (const item of value) {
        if (typeof item === "string") {
          messages.push(item);
        }
      }
      continue;
    }

    if (typeof value === "string") {
      messages.push(
        localizedFieldFallbacks[field]?.[locale] ?? value,
      );
    }
  }

  if (messages.length > 0) {
    return messages;
  }

  return [
    locale === "fa"
      ? "درخواست انجام نشد. اطلاعات واردشده را بررسی کنید."
      : "The request could not be completed. Check the information you entered.",
  ];
}

export function getErrorMessage(
  error: unknown,
  locale: EndooraLocale = "fa",
): string {
  return apiErrorMessages(error, locale)[0];
}

export async function persistPreferredLocale(
  locale: EndooraLocale,
): Promise<void> {
  await endooraApi("/auth/me/", {
    method: "PATCH",
    json: { preferred_locale: locale },
  });
}
