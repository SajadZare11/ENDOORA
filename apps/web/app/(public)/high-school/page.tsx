import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "زبان دبیرستان | ایندورا",
  description: "آموزش جامع و تعاملی کتب زبان انگلیسی دبیرستان (پایه‌های دهم، یازدهم و دوازدهم).",
};

const HIGH_SCHOOL_GRADES = [
  {
    grade: "پایه دهم (Grade 10)",
    book: "Vision 1",
    cefr: "A2",
    href: "/high-school/grade-10",
    status: "active",
    highlight: "تمام ۴ درس پایه دهم (نجات طبیعت، شگفتی‌های خلقت، ارزش دانش، جهان‌گردی) کاملاً آماده و تعاملی هستند.",
    description: "شامل ۴ درس جامع: نجات طبیعت، شگفتی‌های خلقت، ارزش دانش، و ایران‌گردی و جهان‌گردی.",
    themeColor: "#8b5cf6",
    themeGradient: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
    themeShadow: "0 4px 14px rgba(139, 92, 246, 0.18)",
    badgeBg: "#f5f3ff",
  },
  {
    grade: "پایه یازدهم (Grade 11)",
    book: "Vision 2",
    cefr: "B1",
    href: "/high-school/grade-11",
    status: "active",
    highlight: "تمام ۳ درس پایه یازدهم (شناخت مردم، سبک زندگی سالم، هنر و فرهنگ) کاملاً آماده و تعاملی هستند.",
    description: "شامل ۳ درس تخصصی برای ارتقای دامنه واژگان و مهارت درک مطلب کنکور و نهایی.",
    themeColor: "#7c3aed",
    themeGradient: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
    themeShadow: "0 4px 14px rgba(124, 58, 237, 0.20)",
    badgeBg: "#ede9fe",
  },
  {
    grade: "پایه دوازدهم (Grade 12)",
    book: "Vision 3",
    cefr: "B1+",
    href: "/high-school/grade-12",
    status: "active",
    highlight: "تمام ۳ درس پایه دوازدهم (حس قدردانی، فرهنگ لغت و انرژی‌های تجدیدپذیر) کاملاً آماده، استقرایی و تعاملی هستند.",
    description: "تمرکز ویژه بر امتحانات نهایی خرداد، تست‌های کنکور سراسری، گرامر مجهول و شرطی، کارگاه ضرب‌المثل‌ها و پاراگراف‌نویسی کامل.",
    themeColor: "#5b21b6",
    themeGradient: "linear-gradient(135deg, #5b21b6 0%, #4c1d95 100%)",
    themeShadow: "0 4px 14px rgba(91, 33, 182, 0.25)",
    badgeBg: "#f5f3ff",
  },
];

export default function HighSchoolRootPage() {
  return (
    <div style={{ maxInlineSize: "1050px", marginInline: "auto", padding: "1.5rem 1rem", direction: "rtl" }}>
      <header style={{ marginBottom: "2rem", borderBottom: "1px solid var(--color-border, #e2e8f0)", paddingBottom: "1rem" }}>
        <span style={{ background: "var(--school-violet-light, #f5f3ff)", color: "var(--school-violet-base, #6d28d9)", fontWeight: 700, fontSize: "0.8rem", padding: "0.25rem 0.65rem", borderRadius: "9999px", border: "1px solid var(--school-violet-border, #ddd6fe)" }}>
          مرکز آموزش دوره دوم متوسطه
        </span>
        <h1 style={{ margin: "0.5rem 0", fontSize: "1.75rem", fontWeight: 800, color: "var(--color-text, #0f172a)" }}>
          بخش زبان انگلیسی دبیرستان (Vision ۱، ۲ و ۳)
        </h1>
        <p style={{ margin: 0, color: "var(--color-text-secondary, #475569)", fontSize: "0.95rem", lineHeight: 1.6 }}>
          پایه تحصیلی مورد نظر خود را انتخاب کنید تا به آموزش‌های استقرایی، حل تمارین خط‌به‌خط و کارگاه‌های صوتی تعاملی دسترسی داشته باشید.
        </p>
      </header>

      {/* Featured Tamrin 20 Card */}
      <section
        data-exam-feature=""
        style={{
          background: "linear-gradient(135deg, #4c1d95 0%, #6d28d9 50%, #7c3aed 100%)",
          color: "#ffffff",
          borderRadius: "14px",
          padding: "1.5rem",
          marginBottom: "2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1.25rem",
          boxShadow: "0 10px 28px -4px rgba(109, 40, 217, 0.35)",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.35rem" }}>
            <span
              style={{
                background: "rgba(255, 255, 255, 0.2)",
                fontSize: "0.75rem",
                fontWeight: 700,
                padding: "0.2rem 0.6rem",
                borderRadius: "999px",
                backdropFilter: "blur(4px)",
              }}
            >
              بخش ویژه امتحانات نهایی
            </span>
            <span
              style={{
                background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                color: "#ffffff",
                fontSize: "0.75rem",
                fontWeight: 700,
                padding: "0.2rem 0.6rem",
                borderRadius: "999px",
                boxShadow: "0 2px 8px rgba(245, 158, 11, 0.4)",
              }}
            >
              ⭐ زبان دوازدهم (Vision 3)
            </span>
          </div>
          <h2 style={{ margin: "0.25rem 0", fontSize: "1.35rem", fontWeight: 800 }}>
            تمرین تا ۲۰ (بانک تعاملی بیش از ۱۰۰۰ سوال امتحانات نهایی)
          </h2>
          <p style={{ margin: 0, fontSize: "0.9rem", opacity: 0.95, lineHeight: 1.5, maxInlineSize: "40rem" }}>
            حل درس به درس و مهارت به مهارت (شنیداری با صوت، واژگان، گرامر، درک مطلب، نگارش) با تصحیح هوشمند، توضیحات تکمیلی، و شروع با ۲۰ سوال طلایی.
          </p>
        </div>

        <Link
          href="/high-school/grade-12/tamrin20"
          style={{
            background: "#ffffff",
            color: "#5b21b6",
            padding: "0.75rem 1.25rem",
            borderRadius: "10px",
            fontWeight: 800,
            fontSize: "0.95rem",
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            whiteSpace: "nowrap",
          }}
        >
          ورود به تمرین تا ۲۰ دوازدهم ←
        </Link>
      </section>

      {/* Featured Listening Audio Downloads Card */}
      <section
        style={{
          background: "var(--color-surface, #ffffff)",
          border: "1.5px solid var(--school-violet-border, #ddd6fe)",
          borderInlineStart: "5px solid var(--school-violet-base, #6d28d9)",
          borderRadius: "14px",
          padding: "1.35rem 1.5rem",
          marginBottom: "2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1.25rem",
          boxShadow: "0 8px 24px -6px rgba(109, 40, 217, 0.14)",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.35rem" }}>
            <span
              style={{
                background: "var(--school-gold-light, #fef3c7)",
                color: "var(--school-gold-deep, #b45309)",
                border: "1px solid var(--school-gold-border, #fde68a)",
                fontSize: "0.75rem",
                fontWeight: 800,
                padding: "0.2rem 0.6rem",
                borderRadius: "999px",
              }}
            >
              🎧 آرشیو صوتی کتب درسی
            </span>
            <span
              style={{
                background: "var(--school-violet-light, #f5f3ff)",
                color: "var(--school-violet-base, #6d28d9)",
                border: "1px solid var(--school-violet-border, #ddd6fe)",
                fontSize: "0.75rem",
                fontWeight: 700,
                padding: "0.2rem 0.6rem",
                borderRadius: "999px",
              }}
            >
              پایه‌های دهم، یازدهم و دوازدهم
            </span>
          </div>
          <h2 style={{ margin: "0.25rem 0", fontSize: "1.3rem", fontWeight: 800, color: "var(--color-text, #0f172a)" }}>
            دانلود فایل‌های شنیداری (Vision ۱، ۲ و ۳)
          </h2>
          <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--color-text-secondary, #475569)", lineHeight: 1.55, maxInlineSize: "40rem" }}>
            پخش آنلاین با کنترل سرعت و دانلود رایگان فایل‌های صوتی هر درس شامل مکالمه، واژگان و اصطلاحات، درک مطلب، شنیداری و گفتاری و آنچه آموختید.
          </p>
        </div>

        <Link
          href="/high-school/listening-downloads"
          style={{
            background: "linear-gradient(135deg, #6d28d9 0%, #7c3aed 100%)",
            color: "#ffffff",
            padding: "0.75rem 1.25rem",
            borderRadius: "10px",
            fontWeight: 800,
            fontSize: "0.92rem",
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            boxShadow: "0 4px 14px rgba(109, 40, 217, 0.28)",
            whiteSpace: "nowrap",
          }}
        >
          دانلود فایل‌های شنیداری ←
        </Link>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(var(--student-grade-width, 310px), 1fr))", gap: "1.25rem" }}>
        {HIGH_SCHOOL_GRADES.map((g, idx) => {
          const isActive = g.status === "active";

          return (
            <div
              key={idx}
              style={{
                background: "var(--color-surface, #ffffff)",
                border: isActive ? `2px solid ${g.themeColor}` : "1px solid var(--color-border, #e2e8f0)",
                borderRadius: "14px",
                padding: "1.25rem",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: isActive ? g.themeShadow : "none",
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: g.themeColor }}>
                    کتاب درسی: {g.book}
                  </span>
                  <span
                    style={{
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      padding: "0.2rem 0.5rem",
                      borderRadius: "6px",
                      background: isActive ? "#dcfce7" : "#f1f5f9",
                      color: isActive ? "#15803d" : "#64748b",
                    }}
                  >
                    {isActive ? "فعال" : "به‌زودی"}
                  </span>
                </div>

                <h2 style={{ margin: "0 0 0.5rem 0", fontSize: "1.3rem", fontWeight: 800, color: "var(--color-text, #0f172a)" }}>
                  {g.grade}
                </h2>

                <p style={{ margin: "0 0 0.75rem 0", color: "var(--color-text-secondary, #475569)", fontSize: "0.85rem", lineHeight: 1.5 }}>
                  {g.description}
                </p>

                <div style={{ padding: "0.5rem 0.75rem", background: "var(--color-canvas, #f8fafc)", borderRadius: "8px", border: "1px solid var(--color-border, #e2e8f0)", marginBottom: "1rem", fontSize: "0.8rem", color: "var(--color-text, #1e293b)" }}>
                  💡 <strong>نکته: </strong>{g.highlight}
                </div>
              </div>

              <div>
                {isActive ? (
                  <Link
                    href={g.href}
                    style={{
                      display: "block",
                      textAlign: "center",
                      padding: "0.65rem 1rem",
                      background: g.themeGradient,
                      color: "#ffffff",
                      borderRadius: "8px",
                      fontWeight: 700,
                      textDecoration: "none",
                      fontSize: "0.9rem",
                      boxShadow: `0 3px 10px -2px ${g.themeColor}55`,
                    }}
                  >
                    ورود به دروس {g.book} ({g.grade.split(" ")[0]} {g.grade.split(" ")[1]}) ←
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    style={{
                      inlineSize: "100%",
                      padding: "0.65rem 1rem",
                      background: "#f1f5f9",
                      color: "#94a3b8",
                      borderRadius: "8px",
                      fontWeight: 600,
                      border: "none",
                      fontSize: "0.85rem",
                      cursor: "not-allowed",
                    }}
                  >
                    به‌زودی در دسترس قرار می‌گیرد
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
