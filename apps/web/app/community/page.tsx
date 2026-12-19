"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Input } from "@endoora/ui";
import { PublicShell } from "@/components/marketing/PublicShell";
import { endooraApi, EndooraApiError, apiErrorMessages } from "@/lib/endoora-api";
import { MyCommunityControls, ReportControls } from "./CommunityControls";

interface CommentItem {
  id: string;
  author: string;
  author_name: string;
  content: string;
  created_at: string;
}

interface CommunityPost {
  id: string;
  author: string;
  author_name: string;
  author_role: string;
  is_verified_teacher: boolean;
  post_type: string;
  audience: string;
  title_fa: string;
  title_en?: string;
  content_fa: string;
  content_en?: string;
  tags: string[];
  reactions_count: number;
  comments_count: number;
  is_user_reacted: boolean;
  is_monthly_featured: boolean;
  created_at: string;
  comments?: CommentItem[];
}

const POST_TYPES = [
  { key: "", label: "همه موضوعات" },
  { key: "question", label: "پرسش درسی" },
  { key: "learner_post", label: "جزوه و نکته مطالعه" },
  { key: "teacher_experience", label: "تجربه تدریس اساتید" },
  { key: "resource", label: "نقد و معرفی منبع" },
];

export default function CommunityPage() {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [featured, setFeatured] = useState<CommunityPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState("");
  const isAuthenticated = Boolean(userId);
  const [blockRevision, setBlockRevision] = useState(0);

  // Filters
  const [filter, setFilter] = useState({ type: "", query: "" });
  const [searchQuery, setSearchQuery] = useState("");
  const [closed, setClosed] = useState(false);

  // Composer state
  const [composerOpen, setComposerOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newPostType, setNewPostType] = useState("question");
  const [newTags, setNewTags] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Comments drawer per post
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState<Record<string, string>>({});

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const params = new URLSearchParams();
    if (filter.type) params.set("post_type", filter.type);
    if (filter.query) params.set("q", filter.query);
    const query = params.size ? "?" + params.toString() : "";
    void Promise.allSettled([
      endooraApi<CommunityPost[]>(`/community/posts/${query}`, { signal }),
      endooraApi<{ featured_post: CommunityPost | null }>("/community/posts/featured/", { signal }),
      endooraApi<{ id: number | string }>("/auth/me/", { signal }),
    ]).then(([postsRes, featuredRes, meRes]) => {
      if (signal.aborted) return;
      if (postsRes.status === "fulfilled") {
        setPosts(Array.isArray(postsRes.value) ? postsRes.value : []);
      } else if (postsRes.reason instanceof EndooraApiError && postsRes.reason.status === 404 &&
          featuredRes.status === "rejected" && featuredRes.reason instanceof EndooraApiError &&
          featuredRes.reason.status === 404) {
        setClosed(true);
      } else {
        setError(apiErrorMessages(postsRes.reason, "fa").join(" "));
      }
      setFeatured(featuredRes.status === "fulfilled" ? featuredRes.value.featured_post || null : null);
      setUserId(meRes.status === "fulfilled" && postsRes.status === "fulfilled" ? String(meRes.value.id) : "");
      setLoading(false);
    });
    return () => controller.abort();
  }, [filter]);

  function loadFeed(type = filter.type) {
    setLoading(true);
    setError(null);
    setFilter({ type, query: searchQuery.trim() });
  }

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const tags = newTags
        .split(/[,،]+/)
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 6);
      const created = await endooraApi<CommunityPost>("/community/posts/", {
        method: "POST",
        json: {
          post_type: newPostType,
          audience: "all",
          title_fa: newTitle.trim(),
          content_fa: newContent.trim(),
          tags,
        },
      });
      setPosts((prev) => [created, ...prev]);
      setNewTitle("");
      setNewContent("");
      setNewTags("");
      setComposerOpen(false);
      setFeedback("نوشته شما با موفقیت در کامیونیتی منتشر شد.");
    } catch (err) {
      setFeedback(apiErrorMessages(err, "fa").join(" "));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleReaction(postId: string) {
    try {
      const res = await endooraApi<{ action: "added" | "removed"; reactions_count: number }>(
        `/community/posts/${postId}/reactions/`,
        { method: "POST", json: { reaction_type: "like" } },
      );
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                is_user_reacted: res.action === "added",
                reactions_count: res.reactions_count,
              }
            : p,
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
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                comments_count: p.comments_count + 1,
                comments: [...(p.comments || []), created],
              }
            : p,
        ),
      );
      setCommentText((prev) => ({ ...prev, [postId]: "" }));
    } catch (err) {
      setFeedback(apiErrorMessages(err, "fa").join(" "));
    }
  }

  function refreshBlocks() {
    setBlockRevision(n => n + 1);
    setFeatured(null);
    setFeedback("فهرست مسدودیت‌ها به‌روز شد.");
    loadFeed();
  }

  async function showComments(post: CommunityPost) {
    if (openCommentsPostId === post.id) { setOpenCommentsPostId(null); return; }
    setOpenCommentsPostId(post.id);
    try {
      const { comments } = await endooraApi<{ comments: CommentItem[] }>(`/community/posts/${post.id}/comments/`);
      setPosts(rows => rows.map(item => item.id === post.id ? { ...item, comments, comments_count: comments.length } : item));
    } catch (err) { setFeedback(apiErrorMessages(err, "fa").join(" ")); }
  }

  if (closed) {
    return <PublicShell locale="fa" currentPath="/community">
      <main className="account-panel" dir="rtl" lang="fa">
        <h1>انجمن فعلاً در دسترس نیست</h1>
        <p>برای پرسش درباره دوره یا پیگیری درخواست، از مرکز پشتیبانی استفاده کنید.</p>
        <Link href="/support">مرکز پشتیبانی</Link>
        <MyCommunityControls closed/>
      </main>
    </PublicShell>;
  }

  return (
    <PublicShell locale="fa" currentPath="/community">
      <main dir="rtl" style={{ maxWidth: "960px", margin: "0 auto", padding: "2rem 1rem", display: "grid", gap: "1.5rem" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "1.75rem", fontWeight: 800 }}>انجمن و تبادل تجربه آموزشی ایندورا</h1>
            <p style={{ margin: "0.4rem 0 0", color: "var(--color-muted, #64748b)" }}>
              پرسش‌وپاسخ زبان‌آموزان، یادداشت‌های تدریس اساتید تأییدشده و نکات آزمون‌های آیلتس و نهایی
            </p>
          </div>
          {isAuthenticated ? (
            <Button onClick={() => setComposerOpen((prev) => !prev)}>
              {composerOpen ? "بستن فرم ارسال" : "✍️ ارسال نوشته جدید"}
            </Button>
          ) : (
            <Link href="/auth/login" style={{ fontWeight: 700, color: "var(--color-primary, #2563eb)" }}>
              ورود برای ارسال نظر و پرسش ←
            </Link>
          )}
        </header>
        {isAuthenticated && <MyCommunityControls key={blockRevision} closed={false} changed={refreshBlocks}/>}

        {feedback && (
          <div
            role="status"
            style={{
              padding: "0.85rem 1rem",
              borderRadius: "10px",
              background: "var(--color-surface-elevated, #f1f5f9)",
              border: "1px solid var(--color-border, #cbd5e1)",
              fontWeight: 600,
            }}
          >
            {feedback}
          </div>
        )}

        {composerOpen && (
          <form
            onSubmit={handleCreatePost}
            style={{
              padding: "1.25rem",
              borderRadius: "14px",
              border: "1px solid var(--color-border, #cbd5e1)",
              display: "grid",
              gap: "0.85rem",
            }}
          >
            <h2 style={{ margin: 0, fontSize: "1.1rem" }}>ایجاد نوشته جدید</h2>
            <select
              aria-label="نوع نوشته"
              value={newPostType}
              onChange={(e) => setNewPostType(e.target.value)}
              style={{ padding: "0.55rem", borderRadius: "8px", border: "1px solid var(--color-border, #cbd5e1)" }}
            >
              {POST_TYPES.filter((type) => type.key).map((type) => (
                <option key={type.key} value={type.key}>{type.label}</option>
              ))}
            </select>
            <Input
              aria-label="عنوان نوشته"
              placeholder="عنوان پرسش یا یادداشت..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
            <textarea
              aria-label="متن نوشته"
              rows={4}
              placeholder="متن کامل پرسش یا نکته آموزشی..."
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              required
              style={{ padding: "0.75rem", borderRadius: "8px", border: "1px solid var(--color-border, #cbd5e1)" }}
            />
            <Input
              aria-label="برچسب‌های نوشته"
              placeholder="برچسب‌ها (با کاما جدا کنید، مثال: IELTS, Writing)"
              value={newTags}
              onChange={(e) => setNewTags(e.target.value)}
            />
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <Button type="submit" disabled={submitting}>
                {submitting ? "در حال انتشار..." : "انتشار نوشته"}
              </Button>
            </div>
          </form>
        )}

        {/* Filter & Search Bar */}
        <section style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
            {POST_TYPES.map((t) => (
              <button
                key={t.key || "all"}
                type="button"
                onClick={() => loadFeed(t.key)}
                aria-pressed={filter.type === t.key}
                style={{
                  padding: "0.45rem 0.9rem",
                  borderRadius: "999px",
                  border: "1px solid var(--color-border, #cbd5e1)",
                  background: filter.type === t.key ? "var(--color-primary, #2563eb)" : "transparent",
                  color: filter.type === t.key ? "#ffffff" : "inherit",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: "0.5rem", marginInlineStart: "auto" }}>
            <Input
              aria-label="جستجو در انجمن"
              placeholder="جستجو در انجمن..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Button type="button" onClick={() => void loadFeed()}>
              جستجو
            </Button>
          </div>
        </section>

        {/* Featured Editorial Highlight */}
        {featured && (
          <section
            style={{
              padding: "1.25rem",
              borderRadius: "14px",
              border: "2px solid var(--color-primary, #2563eb)",
              display: "grid",
              gap: "0.5rem",
            }}
          >
            <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--color-primary, #2563eb)" }}>
              ⭐ منتخب تحریریه ماه
            </span>
            <h2 style={{ margin: 0 }}>{featured.title_fa}</h2>
            <p style={{ margin: 0, lineHeight: 1.7 }}>{featured.content_fa}</p>
          </section>
        )}

        {/* Posts Feed */}
        {loading ? (
          <p>در حال دریافت نوشته‌های کامیونیتی...</p>
        ) : error ? (
          <div style={{ color: "#dc2626", fontWeight: 600 }}>
            <p>{error}</p>
            <Button onClick={() => void loadFeed()}>تلاش مجدد</Button>
          </div>
        ) : posts.length === 0 ? (
          <div
            style={{
              padding: "2rem",
              borderRadius: "14px",
              border: "1px dashed var(--color-border, #cbd5e1)",
              textAlign: "center",
            }}
          >
            <p style={{ margin: 0 }}>هنوز نوشته‌ای در این بخش منتشر نشده است.</p>
          </div>
        ) : (
          <section style={{ display: "grid", gap: "1rem" }}>
            {posts.map((post) => (
              <article
                key={post.id}
                id={`post-${post.id}`}
                style={{
                  padding: "1.25rem",
                  borderRadius: "14px",
                  border: "1px solid var(--color-border, #cbd5e1)",
                  display: "grid",
                  gap: "0.75rem",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                  <div>
                    <strong>{post.author_name || "کاربر ایندورا"}</strong>
                    {post.is_verified_teacher && (
                      <span style={{ marginInlineStart: "0.5rem", fontSize: "0.82rem", color: "#059669", fontWeight: 700 }}>
                        ✓ مدرس تأییدشده
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: "0.82rem", color: "var(--color-muted, #64748b)" }}>
                    {new Date(post.created_at).toLocaleDateString("fa-IR")}
                  </span>
                </div>

                <h3 style={{ margin: 0, fontSize: "1.15rem" }}>{post.title_fa}</h3>
                <p style={{ margin: 0, lineHeight: 1.75, whiteSpace: "pre-wrap" }}>{post.content_fa}</p>

                {Array.isArray(post.tags) && post.tags.length > 0 && (
                  <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          fontSize: "0.8rem",
                          padding: "0.2rem 0.6rem",
                          borderRadius: "999px",
                          background: "var(--color-surface-elevated, #f1f5f9)",
                        }}
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap", paddingTop: "0.25rem" }}>
                  <button
                    type="button"
                    disabled={!isAuthenticated}
                    aria-label="پسندیدن نوشته"
                    aria-pressed={Boolean(post.is_user_reacted)}
                    onClick={() => void handleToggleReaction(post.id)}
                    style={{
                      background: "transparent",
                      border: "1px solid var(--color-border, #cbd5e1)",
                      borderRadius: "8px",
                      padding: "0.35rem 0.75rem",
                      cursor: "pointer",
                    }}
                  >
                    {post.is_user_reacted ? "❤️" : "🤍"} {post.reactions_count}
                  </button>
                  <button
                    type="button"
                    aria-expanded={openCommentsPostId === post.id}
                    onClick={() => void showComments(post)}
                    style={{
                      background: "transparent",
                      border: "1px solid var(--color-border, #cbd5e1)",
                      borderRadius: "8px",
                      padding: "0.35rem 0.75rem",
                      cursor: "pointer",
                    }}
                  >
                    💬 دیدگاه‌ها ({post.comments_count})
                  </button>
                  {isAuthenticated && post.author !== userId &&
                    <ReportControls target={post} kind="post" changed={refreshBlocks}/>}

                </div>

                {openCommentsPostId === post.id && (
                  <div style={{ borderTop: "1px solid var(--color-border, #cbd5e1)", paddingTop: "0.75rem", display: "grid", gap: "0.65rem" }}>
                    {(post.comments || []).map((c) => (
                      <div key={c.id} style={{ padding: "0.5rem 0.75rem", borderRadius: "8px", background: "var(--color-surface-elevated, #f8fafc)" }}>
                        <strong>{c.author_name}: </strong>
                        <span>{c.content}</span>
                        {isAuthenticated && c.author !== userId &&
                          <ReportControls target={c} kind="comment" changed={refreshBlocks}/>}
                      </div>
                    ))}
                    {isAuthenticated && (
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <Input
                          aria-label="متن دیدگاه"
                          placeholder="دیدگاه خود را بنویسید..."
                          value={commentText[post.id] || ""}
                          onChange={(e) =>
                            setCommentText((prev) => ({ ...prev, [post.id]: e.target.value }))
                          }
                        />
                        <Button type="button" onClick={() => void handleAddComment(post.id)}>
                          ارسال
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </article>
            ))}
          </section>
        )}
      </main>
    </PublicShell>
  );
}
