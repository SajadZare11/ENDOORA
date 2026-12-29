"use client";

import React, { useState } from "react";
import { Button, Input } from "@endoora/ui";
import { endooraApi, apiErrorMessages } from "@/lib/endoora-api";
import {
  ALLOWED_LESSON_FORMATS,
  CURRICULUM_TOPICS,
  LICENSE_OPTIONS,
  PUBLIC_POST_TYPES,
  WEEKLY_CHALLENGE_TAG,
  canAccessTeacherRoom,
  type CommunityPillar,
  type CommunityPost,
  type CurrentUserProfile,
} from "./community-config";
import styles from "./community.module.css";

interface CommunityComposerProps {
  pillar: CommunityPillar;
  user: CurrentUserProfile;
  presetTag?: string;
  onCreated: (post: CommunityPost) => void;
  onCancel: () => void;
  onFeedback: (message: string) => void;
}

function defaultPostTypeFor(pillar: CommunityPillar, user: CurrentUserProfile): string {
  if (pillar === "qa") return "question";
  if (pillar === "challenge") return "learner_post";
  if (pillar === "teachers" && canAccessTeacherRoom(user)) {
    return "lesson_plan";
  }
  return "question";
}

function defaultTagsFor(pillar: CommunityPillar, presetTag?: string): string {
  const initial: string[] = [];
  if (pillar === "challenge") initial.push(WEEKLY_CHALLENGE_TAG);
  if (presetTag && !initial.includes(presetTag)) initial.push(presetTag);
  return initial.join("، ");
}

export function CommunityComposer({
  pillar,
  user,
  presetTag,
  onCreated,
  onCancel,
  onFeedback,
}: CommunityComposerProps) {
  const isTeacherEligible = canAccessTeacherRoom(user);

  const [postType, setPostType] = useState(() => defaultPostTypeFor(pillar, user));
  const [audience, setAudience] = useState<"all" | "teachers">(() =>
    pillar === "teachers" && isTeacherEligible ? "teachers" : "all",
  );
  const [titleFa, setTitleFa] = useState("");
  const [contentFa, setContentFa] = useState("");
  const [contentEn, setContentEn] = useState("");
  const [tagsText, setTagsText] = useState(() => defaultTagsFor(pillar, presetTag));
  const [showEnglishField, setShowEnglishField] = useState(pillar === "challenge");

  // Lesson plan structured metadata
  const [licenseType, setLicenseType] = useState("cc_by_sa");
  const [copyrightAttribution, setCopyrightAttribution] = useState("");
  const [gradeLevel, setGradeLevel] = useState("");
  const [fileFormat, setFileFormat] = useState("pdf");
  const [fileUrl, setFileUrl] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const parsedTags = tagsText
    .split(/[,،]+/)
    .map((tag) => tag.trim())
    .filter(Boolean);

  function toggleSuggestedTag(tag: string) {
    if (parsedTags.includes(tag)) {
      setTagsText(parsedTags.filter((item) => item !== tag).join("، "));
      return;
    }
    if (parsedTags.length >= 6) return;
    setTagsText([...parsedTags, tag].join("، "));
  }

  const availablePostTypes = PUBLIC_POST_TYPES.filter((item) => {
    if (!item.key) return false;
    if (item.key === "teacher_experience" && !user.isVerifiedTeacher) return false;
    if (item.key === "lesson_plan" && !isTeacherEligible) return false;
    return true;
  });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!titleFa.trim() || !contentFa.trim()) return;

    setSubmitting(true);
    try {
      const finalTags = parsedTags.slice(0, 6);
      const payload: Record<string, unknown> = {
        post_type: postType,
        audience: isTeacherEligible ? audience : "all",
        title_fa: titleFa.trim(),
        content_fa: contentFa.trim(),
        tags: finalTags,
      };

      if (contentEn.trim()) {
        payload.content_en = contentEn.trim();
      }

      if (postType === "lesson_plan") {
        payload.lesson_plan_metadata = {
          license_type: licenseType,
          copyright_attribution: copyrightAttribution.trim(),
          grade_level: gradeLevel.trim(),
          file_format: fileFormat,
          ...(fileUrl.trim() ? { file_url: fileUrl.trim() } : {}),
        };
      }

      const created = await endooraApi<CommunityPost>("/community/posts/", {
        method: "POST",
        json: payload,
      });

      onCreated(created);
      setTitleFa("");
      setContentFa("");
      setContentEn("");
      setCopyrightAttribution("");
      setGradeLevel("");
      setFileUrl("");
      onFeedback("نوشته شما با موفقیت در کامیونیتی منتشر شد.");
    } catch (error) {
      onFeedback(apiErrorMessages(error, "fa").join(" "));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.composerCard}>
      <div className={styles.composerHeader}>
        <h2 className={styles.composerTitle}>
          {pillar === "qa"
            ? "ثبت پرسش درسی جدید"
            : pillar === "challenge"
              ? "ارسال پاسخ چالش هفتگی"
              : pillar === "teachers"
                ? "انتشار در اتاق اساتید"
                : "ایجاد نوشته جدید"}
        </h2>
        <button type="button" className={styles.secondaryBtn} onClick={onCancel}>
          انصراف
        </button>
      </div>

      <div className={styles.formGrid}>
        <div className={styles.formGroup}>
          <label className={styles.formLabel} htmlFor="community-post-type">
            نوع نوشته
          </label>
          <select
            id="community-post-type"
            aria-label="نوع نوشته"
            value={postType}
            onChange={(event) => setPostType(event.target.value)}
            className={styles.formSelect}
          >
            {availablePostTypes.map((type) => (
              <option key={type.key} value={type.key}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {isTeacherEligible && (
          <div className={styles.formGroup}>
            <label className={styles.formLabel} htmlFor="community-post-audience">
              بخش انتشار
            </label>
            <select
              id="community-post-audience"
              aria-label="بخش انتشار"
              value={audience}
              onChange={(event) => setAudience(event.target.value === "teachers" ? "teachers" : "all")}
              className={styles.formSelect}
            >
              <option value="all">عمومی (قابل مشاهده برای همه)</option>
              <option value="teachers">اتاق اساتید (فقط ویژه مدرسان)</option>
            </select>
          </div>
        )}
      </div>

      <div className={styles.formGroup}>
        <label className={styles.formLabel} htmlFor="community-post-title">
          عنوان نوشته
        </label>
        <Input
          id="community-post-title"
          aria-label="عنوان نوشته"
          placeholder={
            pillar === "qa"
              ? "مثلاً: تفاوت ساختار مجهول در درس ۱ دوازدهم با ماضی ساده چیست؟"
              : pillar === "challenge"
                ? "مثلاً: پاسخ من به چالش هفتگی Small Talk"
                : "عنوان پرسش، طرح درس یا یادداشت..."
          }
          value={titleFa}
          onChange={(event) => setTitleFa(event.target.value)}
          required
        />
      </div>

      {showEnglishField ? (
        <div className={styles.formGroup}>
          <label className={styles.formLabel} htmlFor="community-post-en">
            متن انگلیسی تمرین یا پاسخ چالش (اختیاری)
          </label>
          <textarea
            id="community-post-en"
            aria-label="متن انگلیسی نوشته"
            dir="ltr"
            rows={3}
            placeholder="Write your English sentences, Writing paragraph, or Small Talk dialogue here..."
            value={contentEn}
            onChange={(event) => setContentEn(event.target.value)}
            className={`${styles.formTextarea} ${styles.formTextareaLtr}`}
          />
        </div>
      ) : (
        <div>
          <button
            type="button"
            className={styles.topicChip}
            onClick={() => setShowEnglishField(true)}
          >
            + افزودن متن انگلیسی (مناسب Writing / نمونه جمله)
          </button>
        </div>
      )}

      <div className={styles.formGroup}>
        <label className={styles.formLabel} htmlFor="community-post-content">
          متن نوشته
        </label>
        <textarea
          id="community-post-content"
          aria-label="متن نوشته"
          rows={4}
          placeholder={
            pillar === "qa"
              ? "سوال خود را دقیق بنویسید (شماره درس، جمله نمونه یا بخشی که شک دارید را ذکر کنید)..."
              : pillar === "challenge"
                ? "توضیح کوتاه فارسی: کدام اصطلاح یا نکته گرامری را در پاسخ انگلیسی تمرین کردید؟"
                : "متن کامل پرسش، تجربه تدریس یا نکته آموزشی..."
          }
          value={contentFa}
          onChange={(event) => setContentFa(event.target.value)}
          required
          className={styles.formTextarea}
        />
      </div>

      {postType === "lesson_plan" && (
        <section className={styles.lessonPlanFormSection} aria-label="مشخصات طرح درس و حق نشر">
          <h3 className={styles.lessonPlanFormTitle}>مشخصات طرح درس و لایسنس کپی‌رایت</h3>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label className={styles.formLabel} htmlFor="lesson-license">
                نوع لایسنس (الزامی)
              </label>
              <select
                id="lesson-license"
                value={licenseType}
                onChange={(event) => setLicenseType(event.target.value)}
                className={styles.formSelect}
                required
              >
                {LICENSE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel} htmlFor="lesson-attribution">
                نام مؤلف و انتساب حقوقی (الزامی)
              </label>
              <input
                id="lesson-attribution"
                className={styles.formInput}
                placeholder="مثلاً: استاد کیانی — طراحی‌شده برای کلاس B1"
                value={copyrightAttribution}
                onChange={(event) => setCopyrightAttribution(event.target.value)}
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel} htmlFor="lesson-grade">
                پایه یا سطح CEFR
              </label>
              <input
                id="lesson-grade"
                className={styles.formInput}
                placeholder="مثلاً: دوازدهم، IELTS 6.5+ یا B1"
                value={gradeLevel}
                onChange={(event) => setGradeLevel(event.target.value)}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.formLabel} htmlFor="lesson-format">
                فرمت فایل
              </label>
              <select
                id="lesson-format"
                value={fileFormat}
                onChange={(event) => setFileFormat(event.target.value)}
                className={styles.formSelect}
              >
                {ALLOWED_LESSON_FORMATS.map((fmt) => (
                  <option key={fmt} value={fmt}>
                    {fmt.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel} htmlFor="lesson-file-url">
              لینک فایل طرح درس (اختیاری)
            </label>
            <input
              id="lesson-file-url"
              type="url"
              dir="ltr"
              className={styles.formInput}
              placeholder="https://..."
              value={fileUrl}
              onChange={(event) => setFileUrl(event.target.value)}
            />
          </div>
        </section>
      )}

      <div className={styles.formGroup}>
        <label className={styles.formLabel} htmlFor="community-post-tags">
          برچسب‌های درسی (حداکثر ۶ مورد)
        </label>
        <div className={styles.topicChips}>
          {CURRICULUM_TOPICS.map((topic) => {
            const selected = parsedTags.includes(topic.tag);
            return (
              <button
                key={topic.tag}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleSuggestedTag(topic.tag)}
                className={`${styles.topicChip} ${selected ? styles.topicChipActive : ""}`}
              >
                {selected ? "✓ " : "+ "}
                {topic.labelFa}
              </button>
            );
          })}
        </div>
        <Input
          id="community-post-tags"
          aria-label="برچسب‌های نوشته"
          placeholder="برچسب‌ها (با کاما جدا کنید، مثال: دوازدهم, IELTS Writing)"
          value={tagsText}
          onChange={(event) => setTagsText(event.target.value)}
        />
      </div>

      <p className={styles.piiAlert}>
        حفاظت از حریم خصوصی: لطفاً شماره موبایل، شماره کارت بانکی، کد ملی یا اطلاعات شخصی خود و دیگران را در متن وارد نکنید.
      </p>

      <div className={styles.composerFooter}>
        <Button type="submit" disabled={submitting}>
          {submitting ? "در حال انتشار..." : "انتشار نوشته"}
        </Button>
      </div>
    </form>
  );
}
