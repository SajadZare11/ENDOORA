import { NextRequest, NextResponse } from "next/server";
import type { Tamrin20Skill } from "@endoora/contracts";
import { ALL_SKILLS, getTamrin20Lesson, getTamrin20SkillBatch } from "@/lib/tamrin20-data";

const FREE_PREVIEW_LIMIT = 10;

const apiInternalUrl = (
  process.env.ENDOORA_API_INTERNAL_URL ?? "http://127.0.0.1:8000"
).replace(/\/+$/, "");

function parseLessonNumber(param: string): 1 | 2 | 3 | null {
  const clean = param.toLowerCase().replace("lesson-", "").trim();
  const num = Number.parseInt(clean, 10);
  if (num === 1 || num === 2 || num === 3) return num;
  return null;
}

function parseSkill(param: string): Tamrin20Skill | null {
  const clean = param.toLowerCase().trim() as Tamrin20Skill;
  return ALL_SKILLS.includes(clean) ? clean : null;
}

async function resolveTamrin20Entitlement(request: NextRequest): Promise<{
  isAuthenticated: boolean;
  hasFullAccess: boolean;
}> {
  const cookieHeader = request.headers.get("cookie") ?? "";
  if (!cookieHeader) {
    return { isAuthenticated: false, hasFullAccess: false };
  }
  try {
    const res = await fetch(`${apiInternalUrl}/api/marketplace/entitlements/me/`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Cookie: cookieHeader,
      },
      cache: "no-store",
    });
    if (!res.ok) {
      return { isAuthenticated: false, hasFullAccess: false };
    }
    const data = (await res.json()) as {
      is_authenticated?: boolean;
      scopes?: string[];
    };
    const scopes = Array.isArray(data.scopes) ? data.scopes : [];
    const hasFullAccess =
      scopes.includes("all_access") ||
      scopes.includes("hs:grade12") ||
      scopes.includes("tamrin20:grade12");
    return {
      isAuthenticated: Boolean(data.is_authenticated),
      hasFullAccess,
    };
  } catch {
    return { isAuthenticated: false, hasFullAccess: false };
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ lesson: string; skill: string }> }
) {
  const params = await context.params;
  const lessonNum = parseLessonNumber(params.lesson);
  const skill = parseSkill(params.skill);

  if (!lessonNum || !skill) {
    return NextResponse.json({ detail: "درس یا مهارت نامعتبر است." }, { status: 404 });
  }

  const lesson = getTamrin20Lesson(lessonNum);
  const batch = getTamrin20SkillBatch(lessonNum, skill);
  if (!lesson || !batch) {
    return NextResponse.json({ detail: "بسته سوالات یافت نشد." }, { status: 404 });
  }

  const { isAuthenticated, hasFullAccess } = await resolveTamrin20Entitlement(request);
  const allQuestions = Array.isArray(batch.questions) ? batch.questions : [];
  const visibleQuestions = hasFullAccess
    ? allQuestions
    : allQuestions.slice(0, FREE_PREVIEW_LIMIT);
  const lockedCount = Math.max(0, allQuestions.length - visibleQuestions.length);

  return NextResponse.json(
    {
      lessonNumber: lesson.lesson,
      skill,
      isAuthenticated,
      hasFullAccess,
      totalQuestions: allQuestions.length,
      freePreviewLimit: FREE_PREVIEW_LIMIT,
      lockedCount,
      upgradeUrl: "/pricing?tab=highschool",
      questions: visibleQuestions,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "private, no-store",
      },
    }
  );
}
