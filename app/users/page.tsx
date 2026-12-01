"use client";

import { FormEvent, useEffect, useState } from "react";
import styles from "./users.module.css";

type ManagedUser = {
  id: string;
  username: string;
  createdAt: string;
};

async function fetchUsers(): Promise<ManagedUser[]> {
  const response = await fetch("/api/admin/users");
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "تعذر تحميل الحسابات.");
  }
  return result as ManagedUser[];
}

export default function UsersPage() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchUsers()
      .then(result => {
        if (active) setUsers(result);
      })
      .catch(cause => {
        if (active) setError(cause instanceof Error ? cause.message : "تعذر تحميل الحسابات.");
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const username = String(formData.get("username") || "").trim();
    const password = String(formData.get("password") || "");
    const passwordConfirmation = String(formData.get("passwordConfirmation") || "");

    if (password !== passwordConfirmation) {
      setError("كلمتا المرور غير متطابقتين.");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "تعذر إنشاء الحساب.");
        return;
      }

      setUsers(await fetchUsers());
      form.reset();
      setSuccess(`تم إنشاء حساب ${username}.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر الاتصال بالخادم.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>إدارة الحسابات</h1>
      <p className={styles.description}>أنشئ حسابًا جديدًا لاستخدام لوحة مركز الخدمة.</p>

      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.label} htmlFor="username">اسم المستخدم</label>
        <input
          id="username"
          name="username"
          className={styles.input}
          autoComplete="username"
          minLength={3}
          maxLength={32}
          pattern="[A-Za-z0-9._-]{3,32}"
          title="استخدم من 3 إلى 32 حرفًا إنجليزيًا أو رقمًا أو نقطة أو شرطة."
          required
        />

        <label className={styles.label} htmlFor="password">كلمة المرور</label>
        <input
          id="password"
          name="password"
          className={styles.input}
          type="password"
          autoComplete="new-password"
          minLength={12}
          maxLength={72}
          required
        />

        <label className={styles.label} htmlFor="passwordConfirmation">تأكيد كلمة المرور</label>
        <input
          id="passwordConfirmation"
          name="passwordConfirmation"
          className={styles.input}
          type="password"
          autoComplete="new-password"
          minLength={12}
          maxLength={72}
          required
        />

        {error && <p className={styles.error} role="alert">{error}</p>}
        {success && <p className={styles.success} role="status">{success}</p>}

        <button className={styles.submitButton} type="submit" disabled={isSubmitting}>
          {isSubmitting ? "جارٍ إنشاء الحساب..." : "إنشاء الحساب"}
        </button>
      </form>

      <section className={styles.userList} aria-labelledby="users-heading">
        <h2 id="users-heading" className={styles.listTitle}>الحسابات المضافة</h2>
        {users.length === 0 ? (
          <p className={styles.emptyState}>لا توجد حسابات إضافية حتى الآن.</p>
        ) : (
          <ul className={styles.list}>
            {users.map(user => (
              <li className={styles.listItem} key={user.id}>
                <span>{user.username}</span>
                <time dateTime={user.createdAt}>
                  {new Date(user.createdAt).toLocaleDateString("ar-EG")}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
