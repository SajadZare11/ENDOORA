"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Input } from "@endoora/ui";
import { PublicShell } from "@/components/marketing/PublicShell";
import { endooraApi, EndooraApiError, apiErrorMessages } from "@/lib/endoora-api";
import { MyCommunityControls } from "./CommunityControls";
import { CommunityComposer } from "./CommunityComposer";
import { CommunityPostCard } from "./CommunityPostCard";
import { CommunityClosedView } from "./CommunityClosedView";
import {
  COMMUNITY_PILLARS,
  CURRICULUM_TOPICS,
  PUBLIC_POST_TYPES,
  WEEKLY_CHALLENGE_GUIDE,
  WEEKLY_CHALLENGE_TAG,
  canAccessTeacherRoom,
  type CommentItem,
  type CommunityPillar,
  type CommunityPost,
  type CurrentUserProfile,
} from "./community-config";
import styles from "./community.module.css";

interface MeResponse {
  id: number | string;
  role?: string;
  is_staff?: boolean;
  is_superuser?: boolean;
  capabilities?: {
    teacher_verified?: boolean;
  };
}

interface FeedFilterState {
  pillar: CommunityPillar;
  postType: string;
  tag: string;
  query: string;
  revision: number;
}

export default function CommunityPage() {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [featured, setFeatured] = useState<CommunityPost | null>(null);
  const [pinnedChallenge, setPinnedChallenge] = useState<CommunityPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<CurrentUserProfile | null>(null);
  const [blockRevision, setBlockRevision] = useState(0);
  const [closed, setClosed] = useState(false);

  // Navigation & filter state
  const [filter, setFilter] = useState<FeedFilterState>({
    pillar: "all",
    postType: "",
    tag: "",
    query: "",
    revision: 0,
  });
  const [searchInput, setSearchInput] = useState("");

  // Composer & feedback
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerPillar, setComposerPillar] = useState<CommunityPillar>("all");
  const [feedback, setFeedback] = useState<string | null>(null);

  // Comments drawer state
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState<Record<string, string>>({});

  const isAuthenticated = Boolean(currentUser?.id);
  const teacherRoomAllowed = canAccessTeacherRoom(currentUser);
  const activeTopic = CURRICULUM_TOPICS.find((topic) => topic.tag === filter.tag) || null;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const params = new URLSearchParams();
    if (filter.pillar === "qa") {
      params.set("post_type", filter.postType || "question");
    } else if (filter.pillar === "challenge") {
      params.set("tag", WEEKLY_CHALLENGE_TAG);
      if (filter.postType) params.set("post_type", filter.postType);
    } else if (filter.pillar === "teachers") {
      params.set("audience", "teachers");
      if (filter.postType) params.set("post_type", filter.postType);
    } else {
      if (filter.postType) params.set("post_type", filter.postType);
    }

    if (filter.tag && filter.pillar !== "challenge") {
      params.set("tag", filter.tag);
    }
    if (filter.query) {
      params.set("q", filter.query);
    }

    const queryString = params.size ? `?${params.toString()}` : "";
    const challengeQuery = `?tag=${encodeURIComponent(WEEKLY_CHALLENGE_TAG)}&pinned=true`;

    void Promise.allSettled([
      endooraApi<CommunityPost[]>(`/community/posts/${queryString}`, { signal }),
      endooraApi<{ featured_post: CommunityPost | null }>("/community/posts/featured/", { signal }),
      endooraApi<MeResponse>("/auth/me/", { signal }),
      endooraApi<CommunityPost[]>(`/community/posts/${challengeQuery}`, { signal }),
    ]).then(([postsRes, featuredRes, meRes, challengeRes]) => {
      if (signal.aborted) return;

      if (postsRes.status === "fulfilled") {
        setPosts(Array.isArray(postsRes.value) ? postsRes.value : []);
        setError(null);
      } else if (
        postsRes.reason instanceof EndooraApiError &&
        postsRes.reason.status === 404 &&
        featuredRes.status === "rejected" &&
        featuredRes.reason instanceof EndooraApiError &&
        featuredRes.reason.status === 404
      ) {
        setClosed(true);
      } else {
        setError(apiErrorMessages(postsRes.reason, "fa").join(" "));
      }

      setFeatured(
        featuredRes.status === "fulfilled" ? featuredRes.value.featured_post || null : null,
      );

      if (challengeRes.status === "fulfilled" && Array.isArray(challengeRes.value)) {
        setPinnedChallenge(challengeRes.value[0] || null);
      } else {
        setPinnedChallenge(null);
      }

      if (meRes.status === "fulfilled" && postsRes.status === "fulfilled") {
        setCurrentUser({
          id: String(meRes.value.id),
          role: String(meRes.value.role || "learner"),
          isStaff: Boolean(meRes.value.is_staff),
          isSuperuser: Boolean(meRes.value.is_superuser),
          isVerifiedTeacher: Boolean(meRes.value.capabilities?.teacher_verified),
        });
      } else {
        setCurrentUser(null);
      }

      setLoading(false);
    });

    return () => controller.abort();
  }, [filter]);

  function updateFilter(patch: Partial<FeedFilterState>) {
    setLoading(true);
    setError(null);
    setFilter((prev) => ({
      ...prev,
      ...patch,
      revision: prev.revision + 1,
    }));
  }

  function selectPillar(pillar: CommunityPillar) {
    setComposerPillar(pillar);
    updateFilter({
      pillar,
      postType: "",
      tag: pillar === "challenge" ? WEEKLY_CHALLENGE_TAG : "",
      query: searchInput.trim(),
    });
  }

  function openComposerFor(pillar: CommunityPillar) {
    setComposerPillar(pillar);
    setComposerOpen(true);
    setFeedback(null);
  }

  function handlePostCreated(created: CommunityPost) {
    setPosts((prev) => [created, ...prev]);
    setComposerOpen(false);
  }

  async function handleToggleReaction(postId: string) {
    try {
      const res = await endooraApi<{ action: "added" | "removed"; reactions_count: number }>(
        `/community/posts/${postId}/reactions/`,
        { method: "POST", json: { reaction_type: "like" } },
      );
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                is_user_reacted: res.action === "added",
                reactions_count: res.reactions_count,
              }
            : post,
        ),
      );
    } catch (err) {
      setFeedback(apiErrorMessages(err, "fa").join(" "));
    }
  }

  async function handleToggleComments(post: CommunityPost) {
    if (openCommentsPostId === post.id) {
      setOpenCommentsPostId(null);
      return;
    }
    setOpenCommentsPostId(post.id);
    try {
      const { comments } = await endooraApi<{ comments: CommentItem[] }>(
        `/community/posts/${post.id}/comments/`,
      );
      setPosts((rows) =>
        rows.map((item) =>
          item.id === post.id
            ? {
                ...item,
                comments,
                comments_count: comments.length,
                has_verified_teacher_reply: comments.some((c) => c.is_verified_teacher),
              }
            : item,
        ),
      );
    } catch (err) {
      setFeedback(apiErrorMessages(err, "fa").join(" "));
    }
  }

  async function handleAddComment(postId: string) {
    const content = (commentText[postId] || "").trim();
    if (!content) return;
    try {
      const created = await endooraApi<CommentItem>(`/community/posts/${postId}/comments/`, {
        method: "POST",
        json: { content },
      });
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                comments_count: post.comments_count + 1,
                has_verified_teacher_reply:
                  Boolean(post.has_verified_teacher_reply) || Boolean(created.is_verified_teacher),
                comments: [...(post.comments || []), created],
              }
            : post,
        ),
      );
      setCommentText((prev) => ({ ...prev, [postId]: "" }));
    } catch (err) {
      setFeedback(apiErrorMessages(err, "fa").join(" "));
    }
  }

  function refreshBlocks() {
    setBlockRevision((n) => n + 1);
    setFeatured(null);
    setFeedback("فهرست مسدودیت‌ها به‌روز شد.");
    updateFilter({ query: searchInput.trim() });
  }

  function handleSelectTag(tag: string) {
    if (tag === WEEKLY_CHALLENGE_TAG) {
      selectPillar("challenge");
      return;
    }
    const nextTag = filter.tag === tag ? "" : tag;
    updateFilter({
      pillar: filter.pillar === "challenge" ? "all" : filter.pillar,
      tag: nextTag,
      query: searchInput.trim(),
    });
  }

  if (closed) {
    return (
      <PublicShell locale="fa" currentPath="/community">
        <CommunityClosedView />
      </PublicShell>
    );
  }

  const showCurriculumBar = filter.pillar === "all" || filter.pillar === "qa";
  const showDualSpotlight = filter.pillar === "all" || filter.pillar === "challenge";
  const showTeacherGate = filter.pillar === "teachers" && !teacherRoomAllowed;

  const subTypeOptions =
    filter.pillar === "teachers"
      ? [
          { key: "", label: "همه مطالب اتاق اساتید" },
          { key: "lesson_plan", label: "طرح درس استاندارد" },
          { key: "teacher_experience", label: "تجربه تدریس" },
          { key: "resource", label: "منبع آموزشی" },
        ]
      : PUBLIC_POST_TYPES;

  return (
    <PublicShell locale="fa" currentPath="/community">
      <main className={styles.container} dir="rtl" lang="fa">
        {/* Hero Header */}
        <header className={styles.hero}>
          <div className={styles.heroTopRow}>
            <div className={styles.heroCopy}>
              <span className={styles.heroBadge}>جامعه یادگیری هدفمند ایندورا</span>
              <h1 className={styles.heroTitle}>انجمن و تبادل تجربه آموزشی ایندورا</h1>
              <p className={styles.heroSubtitle}>
                رفع اشکال درسی با پاسخ مدرسان تأییدشده، چالش‌های هفتگی Writing و Small Talk، و اتاق تخصصی طرح درس اساتید.
              </p>
            </div>
            <div className={styles.heroActions}>
              {isAuthenticated ? (
                <Button
                  type="button"
                  onClick={() => {
                    if (composerOpen) {
                      setComposerOpen(false);
                    } else {
                      openComposerFor(filter.pillar === "teachers" && !teacherRoomAllowed ? "all" : filter.pillar);
                    }
                  }}
                >
                  {composerOpen ? "بستن فرم ارسال" : "✍️ ارسال نوشته جدید"}
                </Button>
              ) : (
                <Link href="/auth/login" className={styles.loginLink}>
                  ورود برای ارسال نظر و پرسش ←
                </Link>
              )}
            </div>
          </div>

          {/* 3-Pillar Navigation Grid */}
          <nav className={styles.pillarGrid} aria-label="ستون‌های جامعه آموزشی ایندورا">
            {COMMUNITY_PILLARS.map((pillar) => {
              const active = filter.pillar === pillar.key;
              return (
                <button
                  key={pillar.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectPillar(pillar.key)}
                  className={`${styles.pillarCard} ${active ? styles.pillarCardActive : ""}`}
                >
                  <div className={styles.pillarHead}>
                    <span className={styles.pillarIcon} aria-hidden="true">
                      {pillar.icon}
                    </span>
                    <span className={styles.pillarBadge}>{pillar.badgeFa}</span>
                  </div>
                  <strong className={styles.pillarTitle}>{pillar.titleFa}</strong>
                  <p className={styles.pillarDesc}>{pillar.shortDescFa}</p>
                </button>
              );
            })}
          </nav>
        </header>

        {isAuthenticated && (
          <MyCommunityControls key={blockRevision} closed={false} changed={refreshBlocks} />
        )}

        {feedback && (
          <div role="status" className={styles.toast}>
            {feedback}
          </div>
        )}

        {/* Smart Pillar-Aware Composer */}
        {composerOpen && currentUser && (
          <CommunityComposer
            key={`${composerPillar}:${filter.tag}`}
            pillar={composerPillar}
            user={currentUser}
            presetTag={filter.tag || undefined}
            onCreated={handlePostCreated}
            onCancel={() => setComposerOpen(false)}
            onFeedback={setFeedback}
          />
        )}

        {/* Pillar 1: Curriculum Topic Chips & Module Bridge */}
        {showCurriculumBar && (
          <section className={styles.topicStrip} aria-label="فیلتر برچسب‌های درسی">
            <div className={styles.topicStripHeader}>
              <h2 className={styles.topicStripTitle}>
                🎯 مسیرهای سریع رفع اشکال درسی (با برجسته‌سازی پاسخ مدرس تأییدشده)
              </h2>
              {activeTopic ? (
                <Link href={activeTopic.href} className={styles.topicBridgeLink}>
                  {activeTopic.linkLabelFa} ←
                </Link>
              ) : (
                <Link href="/high-school/grade-12/tamrin20" className={styles.topicBridgeLink}>
                  ورود به تمرین تا ۲۰ ←
                </Link>
              )}
            </div>
            <div className={styles.topicChips}>
              <button
                type="button"
                aria-pressed={filter.tag === ""}
                onClick={() => updateFilter({ tag: "", query: searchInput.trim() })}
                className={`${styles.topicChip} ${filter.tag === "" ? styles.topicChipActive : ""}`}
              >
                همه درس‌ها
              </button>
              {CURRICULUM_TOPICS.map((topic) => {
                const selected = filter.tag === topic.tag;
                return (
                  <button
                    key={topic.tag}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSelectTag(topic.tag)}
                    className={`${styles.topicChip} ${selected ? styles.topicChipActive : ""}`}
                  >
                    #{topic.labelFa}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Pillar 2: Weekly Challenge + Monthly Featured Editorial Spotlight */}
        {showDualSpotlight && (
          <section className={styles.spotlightGrid} aria-label="چالش هفتگی و منتخب ماه">
            <article className={styles.challengeCard}>
              <div className={styles.spotlightHeader}>
                <span className={styles.challengePill}>
                  🏆 {WEEKLY_CHALLENGE_GUIDE.badgeFa}
                </span>
                {pinnedChallenge && (
                  <span className={styles.postTime}>چالش فعال تحریریه</span>
                )}
              </div>

              <h2 className={styles.spotlightTitle}>
                {pinnedChallenge ? pinnedChallenge.title_fa : WEEKLY_CHALLENGE_GUIDE.titleFa}
              </h2>

              {pinnedChallenge ? (
                <>
                  <p className={styles.spotlightBody}>{pinnedChallenge.content_fa}</p>
                  {pinnedChallenge.content_en && (
                    <div className={styles.englishPromptBox}>{pinnedChallenge.content_en}</div>
                  )}
                </>
              ) : (
                <>
                  <div className={styles.englishPromptBox}>{WEEKLY_CHALLENGE_GUIDE.promptEn}</div>
                  <ul className={styles.challengeTips}>
                    {WEEKLY_CHALLENGE_GUIDE.tipsFa.map((tip) => (
                      <li key={tip}>{tip}</li>
                    ))}
                  </ul>
                </>
              )}

              <div className={styles.heroActions}>
                {isAuthenticated ? (
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() => openComposerFor("challenge")}
                  >
                    شرکت در چالش این هفته
                  </button>
                ) : (
                  <Link href="/auth/login" className={styles.primaryBtn}>
                    ورود برای شرکت در چالش
                  </Link>
                )}
                {filter.pillar !== "challenge" && (
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => selectPillar("challenge")}
                  >
                    مشاهده پاسخ‌های چالش
                  </button>
                )}
              </div>
            </article>

            {featured && (
              <article className={styles.featuredCard}>
                <div className={styles.spotlightHeader}>
                  <span className={styles.featuredPill}>⭐ منتخب تحریریه ماه</span>
                  {featured.is_verified_teacher && (
                    <span className={styles.teacherBadge}>✓ مدرس تأییدشده</span>
                  )}
                </div>
                <h2 className={styles.spotlightTitle}>{featured.title_fa}</h2>
                <p className={styles.spotlightBody}>{featured.content_fa}</p>
                {featured.content_en && (
                  <div className={styles.englishPromptBox}>{featured.content_en}</div>
                )}
                {featured.editorial_review_notes && (
                  <div className={styles.featuredNotes}>
                    <strong>چرا تحریریه این نوشته را برگزید؟</strong>
                    <span>{featured.editorial_review_notes}</span>
                  </div>
                )}
              </article>
            )}
          </section>
        )}

        {/* Pillar 3: Teachers Room Gate for Learners/Guests */}
        {showTeacherGate ? (
          <section className={styles.teacherGateCard} aria-label="معرفی اتاق اساتید">
            <span className={styles.teachersOnlyPill}>🎓 ویژه مدرسان تأییدشده ایندورا</span>
            <h2 className={styles.spotlightTitle}>اتاق اساتید؛ فضای اختصاصی طرح درس و تجربه تدریس</h2>
            <p className={styles.spotlightBody}>
              این بخش فقط برای حساب‌های مدرسان ایندورا در دسترس است تا طرح درس‌های استاندارد، فایل‌های کلاسی و تجربه‌های تدریس خود را در محیطی حرفه‌ای به اشتراک بگذارند.
            </p>

            <div className={styles.teacherGateFeatures}>
              <div className={styles.teacherGateItem}>
                <strong>📄 اشتراک طرح درس با لایسنس</strong>
                <span>انتشار طرح درس (PDF، DOCX، صوتی) با ثبت نام مؤلف، سطح CEFR و لایسنس Creative Commons.</span>
              </div>
              <div className={styles.teacherGateItem}>
                <strong>💡 تجربه‌های واقعی تدریس</strong>
                <span>تبادل روش‌های مؤثر برای رفع خطاهای فارسی‌زبان‌ها، مدیریت کلاس آنلاین و آماده‌سازی آیلتس و نهایی.</span>
              </div>
              <div className={styles.teacherGateItem}>
                <strong>✓ نشان مدرس تأییدشده در Q&A</strong>
                <span>پاسخ مدرسان تأییدشده به پرسش‌های زبان‌آموزان با کادر ویژه در بالای دیدگاه‌ها برجسته می‌شود.</span>
              </div>
            </div>

            <div className={styles.heroActions}>
              <Link href="/teach" className={styles.primaryBtn}>
                درخواست عضویت و تدریس در ایندورا ←
              </Link>
              {!isAuthenticated && (
                <Link href="/auth/login" className={styles.secondaryBtn}>
                  ورود به حساب مدرس
                </Link>
              )}
            </div>
          </section>
        ) : (
          <>
            {/* Filter & Search Bar */}
            <section className={styles.controlsBar} aria-label="فیلتر و جستجو">
              {(filter.pillar === "all" || filter.pillar === "teachers") && (
                <div className={styles.typeTabs}>
                  {subTypeOptions.map((typeOption) => (
                    <button
                      key={typeOption.key || "all"}
                      type="button"
                      onClick={() =>
                        updateFilter({
                          postType: typeOption.key,
                          query: searchInput.trim(),
                        })
                      }
                      aria-pressed={filter.postType === typeOption.key}
                      className={`${styles.typeTab} ${
                        filter.postType === typeOption.key ? styles.typeTabActive : ""
                      }`}
                    >
                      {typeOption.label}
                    </button>
                  ))}
                </div>
              )}

              <div className={styles.searchGroup}>
                <Input
                  aria-label="جستجو در انجمن"
                  placeholder="جستجو در انجمن..."
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      updateFilter({ query: searchInput.trim() });
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={() => updateFilter({ query: searchInput.trim() })}
                >
                  جستجو
                </Button>
              </div>
            </section>

            {/* Posts Feed */}
            {loading ? (
              <p className={styles.loadingText}>در حال دریافت نوشته‌های کامیونیتی...</p>
            ) : error ? (
              <div className={styles.errorBox}>
                <p className={styles.resetMargin}>{error}</p>
                <Button type="button" onClick={() => updateFilter({ query: searchInput.trim() })}>
                  تلاش مجدد
                </Button>
              </div>
            ) : posts.length === 0 ? (
              <div className={styles.emptyState}>
                <p className={styles.resetMargin}>هنوز نوشته‌ای در این بخش منتشر نشده است.</p>
                {isAuthenticated && (
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => openComposerFor(filter.pillar)}
                  >
                    اولین نوشته این بخش را شما ثبت کنید
                  </button>
                )}
              </div>
            ) : (
              <section className={styles.feedGrid} aria-label="فهرست نوشته‌های انجمن">
                {posts.map((post) => (
                  <CommunityPostCard
                    key={post.id}
                    post={post}
                    userId={currentUser?.id || ""}
                    isAuthenticated={isAuthenticated}
                    commentsOpen={openCommentsPostId === post.id}
                    commentDraft={commentText[post.id] || ""}
                    onToggleReaction={(postId) => void handleToggleReaction(postId)}
                    onToggleComments={(item) => void handleToggleComments(item)}
                    onCommentDraftChange={(postId, value) =>
                      setCommentText((prev) => ({ ...prev, [postId]: value }))
                    }
                    onAddComment={(postId) => void handleAddComment(postId)}
                    onSelectTag={handleSelectTag}
                    onBlocksChanged={refreshBlocks}
                  />
                ))}
              </section>
            )}
          </>
        )}
      </main>
    </PublicShell>
  );
}
