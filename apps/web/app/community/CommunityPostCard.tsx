"use client";

import React from "react";
import { Button, Input } from "@endoora/ui";
import { ReportControls } from "./CommunityControls";
import {
  LICENSE_LABELS,
  POST_TYPE_LABELS,
  isSafeExternalOrLocalUrl,
  type CommentItem,
  type CommunityPost,
} from "./community-config";
import styles from "./community.module.css";

interface CommunityPostCardProps {
  post: CommunityPost;
  userId: string;
  isAuthenticated: boolean;
  commentsOpen: boolean;
  commentDraft: string;
  onToggleReaction: (postId: string) => void;
  onToggleComments: (post: CommunityPost) => void;
  onCommentDraftChange: (postId: string, value: string) => void;
  onAddComment: (postId: string) => void;
  onSelectTag: (tag: string) => void;
  onBlocksChanged: () => void;
}

function roleLabel(role: string): string {
  if (role === "teacher") return "مدرس";
  if (role === "administrator") return "تحریریه ایندورا";
  return "زبان‌آموز";
}

function sortCommentsTeacherFirst(comments: CommentItem[]): CommentItem[] {
  return [...comments].sort((a, b) => {
    const teacherDiff = Number(Boolean(b.is_verified_teacher)) - Number(Boolean(a.is_verified_teacher));
    if (teacherDiff !== 0) return teacherDiff;
    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
  });
}

export function CommunityPostCard({
  post,
  userId,
  isAuthenticated,
  commentsOpen,
  commentDraft,
  onToggleReaction,
  onToggleComments,
  onCommentDraftChange,
  onAddComment,
  onSelectTag,
  onBlocksChanged,
}: CommunityPostCardProps) {
  const authorName = post.author_name || "کاربر ایندورا";
  const initial = authorName.trim().charAt(0) || "ک";
  const hasTeacherAnswer = Boolean(
    post.has_verified_teacher_reply ||
      (post.comments || []).some((comment) => comment.is_verified_teacher),
  );
  const sortedComments = sortCommentsTeacherFirst(post.comments || []);
  const lessonPlan = post.lesson_plan_metadata;
  const hasLessonPlanMeta =
    post.post_type === "lesson_plan" &&
    lessonPlan &&
    Boolean(lessonPlan.license_type || lessonPlan.copyright_attribution || lessonPlan.file_url);

  const cardClass = [
    styles.postCard,
    post.is_pinned ? styles.postCardPinned : "",
    !post.is_pinned && hasTeacherAnswer ? styles.postCardTeacherAnswered : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article id={`post-${post.id}`} className={cardClass}>
      <div className={styles.postHeader}>
        <div className={styles.authorMeta}>
          <div className={styles.authorAvatar} aria-hidden="true">
            {initial}
          </div>
          <div className={styles.authorInfo}>
            <div className={styles.authorNameRow}>
              <strong className={styles.authorName}>{authorName}</strong>
              {post.is_verified_teacher ? (
                <span className={styles.teacherBadge}>✓ مدرس تأییدشده</span>
              ) : (
                <span className={styles.roleBadge}>{roleLabel(post.author_role)}</span>
              )}
            </div>
            <span className={styles.postTime}>
              {new Date(post.created_at).toLocaleDateString("fa-IR")}
            </span>
          </div>
        </div>

        <div className={styles.headerBadges}>
          {post.is_pinned && <span className={styles.typeBadge}>📌 پین‌شده</span>}
          {post.audience === "teachers" && (
            <span className={styles.teachersOnlyPill}>🎓 اتاق اساتید</span>
          )}
          {hasTeacherAnswer && (
            <span className={styles.teacherAnswerPill}>✓ پاسخ مدرس تأییدشده</span>
          )}
          <span className={styles.typeBadge}>
            {POST_TYPE_LABELS[post.post_type] || "نوشته آموزشی"}
          </span>
        </div>
      </div>

      <div className={styles.postContent}>
        <h3 className={styles.postTitle}>{post.title_fa}</h3>
        {post.title_en && <p className={styles.postTitleEn}>{post.title_en}</p>}
        <p className={styles.postText}>{post.content_fa}</p>
        {post.content_en && (
          <div className={styles.englishPromptBox} aria-label="متن انگلیسی">
            {post.content_en}
          </div>
        )}
      </div>

      {hasLessonPlanMeta && lessonPlan && (
        <div className={styles.lessonPlanBox}>
          <div className={styles.lessonPlanDetails}>
            <span className={styles.lessonPlanTitle}>
              📄 مشخصات طرح درس و حق نشر
            </span>
            <div className={styles.lessonPlanMeta}>
              {lessonPlan.license_type && (
                <span className={styles.licenseTag}>
                  {LICENSE_LABELS[lessonPlan.license_type] || lessonPlan.license_type}
                </span>
              )}
              {lessonPlan.copyright_attribution && (
                <span>مؤلف: {lessonPlan.copyright_attribution}</span>
              )}
              {lessonPlan.grade_level && <span>سطح: {lessonPlan.grade_level}</span>}
              {lessonPlan.file_format && (
                <span dir="ltr">.{lessonPlan.file_format.toUpperCase()}</span>
              )}
            </div>
          </div>
          {isSafeExternalOrLocalUrl(lessonPlan.file_url) && (
            <a
              href={lessonPlan.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.secondaryBtn}
            >
              دریافت فایل طرح درس
            </a>
          )}
        </div>
      )}

      {Array.isArray(post.tags) && post.tags.length > 0 && (
        <div className={styles.tagsRow}>
          {post.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onSelectTag(tag)}
              className={styles.tagButton}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      <div className={styles.postFooter}>
        <button
          type="button"
          disabled={!isAuthenticated}
          aria-label="پسندیدن نوشته"
          aria-pressed={Boolean(post.is_user_reacted)}
          onClick={() => onToggleReaction(post.id)}
          className={`${styles.actionChipBtn} ${post.is_user_reacted ? styles.actionChipBtnActive : ""}`}
        >
          {post.is_user_reacted ? "❤️" : "🤍"} {post.reactions_count}
        </button>

        <button
          type="button"
          aria-expanded={commentsOpen}
          onClick={() => onToggleComments(post)}
          className={styles.actionChipBtn}
        >
          💬 دیدگاه‌ها ({post.comments_count})
        </button>

        {isAuthenticated && post.author !== userId && (
          <ReportControls target={post} kind="post" changed={onBlocksChanged} />
        )}
      </div>

      {commentsOpen && (
        <div className={styles.commentsDrawer}>
          {sortedComments.length > 0 ? (
            <div className={styles.commentList}>
              {sortedComments.map((comment) => (
                <div
                  key={comment.id}
                  className={`${styles.commentCard} ${comment.is_verified_teacher ? styles.commentCardTeacher : ""}`}
                >
                  <div className={styles.commentHeader}>
                    <div className={styles.commentAuthorGroup}>
                      <strong className={styles.commentAuthor}>
                        {comment.author_name || "کاربر ایندورا"}
                      </strong>
                      {comment.is_verified_teacher && (
                        <span className={styles.commentTeacherBadge}>
                          ✓ پاسخ مدرس تأییدشده
                        </span>
                      )}
                    </div>
                    <span className={styles.postTime}>
                      {new Date(comment.created_at).toLocaleDateString("fa-IR")}
                    </span>
                  </div>
                  <p className={styles.commentBody}>{comment.content}</p>
                  {isAuthenticated && comment.author !== userId && (
                    <ReportControls target={comment} kind="comment" changed={onBlocksChanged} />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.postTime}>هنوز دیدگاهی برای این نوشته ثبت نشده است.</p>
          )}

          {isAuthenticated && (
            <div className={styles.commentInputRow}>
              <Input
                aria-label="متن دیدگاه"
                placeholder="پاسخ یا دیدگاه آموزشی خود را بنویسید..."
                value={commentDraft}
                onChange={(event) => onCommentDraftChange(post.id, event.target.value)}
              />
              <Button type="button" onClick={() => onAddComment(post.id)}>
                ارسال
              </Button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
