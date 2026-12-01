"use client";

import { FormEvent, useState } from "react";
import styles from "./login.module.css";

type LoginFormProps = {
  redirectTo: string;
  showConfigurationError: boolean;
};

export default function LoginForm({ redirectTo, showConfigurationError }: LoginFormProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(
    showConfigurationError ? "إعدادات تسجيل الدخول غير مكتملة. يرجى مراجعة إعدادات الخادم." : ""
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.get("username"),
          password: formData.get("password"),
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "تعذر تسجيل الدخول. حاول مرة أخرى.");
        return;
      }

      window.location.assign(redirectTo);
    } catch {
      setError("تعذر الاتصال بالخادم. تحقق من اتصالك وحاول مرة أخرى.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.label} htmlFor="username">اسم المستخدم</label>
      <div className={styles.inputWrap}>
        <span className={styles.inputIcon} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 20v-1.5a7 7 0 0 1 14 0V20H5Z" />
          </svg>
        </span>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          placeholder="أدخل اسم المستخدم"
          required
          maxLength={128}
          dir="auto"
          className={styles.input}
        />
      </div>

      <div className={styles.passwordLabelRow}>
        <label className={styles.label} htmlFor="password">كلمة المرور</label>
      </div>
      <div className={styles.inputWrap}>
        <span className={styles.inputIcon} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <rect x="5" y="10" width="14" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2" />
          </svg>
        </span>
        <input
          id="password"
          name="password"
          type={isPasswordVisible ? "text" : "password"}
          autoComplete="current-password"
          placeholder="أدخل كلمة المرور"
          required
          maxLength={72}
          dir="ltr"
          className={`${styles.input} ${styles.passwordInput}`}
        />
        <button
          type="button"
          className={styles.visibilityButton}
          onClick={() => setIsPasswordVisible((visible) => !visible)}
          aria-label={isPasswordVisible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
        >
          {isPasswordVisible ? "إخفاء" : "إظهار"}
        </button>
      </div>

      {error && <p className={styles.error} role="alert">{error}</p>}

      <button className={styles.submitButton} type="submit" disabled={isSubmitting}>
        {isSubmitting ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
        {!isSubmitting && <span aria-hidden="true">←</span>}
      </button>
      <div className={styles.secureNote}>
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect x="4" y="8" width="12" height="9" rx="2" />
          <path d="M7 8V6a3 3 0 1 1 6 0v2m-3 4v2" />
        </svg>
        بياناتك محمية ومشفرة
      </div>
    </form>
  );
}
