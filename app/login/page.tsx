import LoginForm from "./LoginForm";
import styles from "./login.module.css";
import { isSafeRedirectPath } from "../../lib/auth";

type LoginPageProps = {
  searchParams: Promise<{ next?: string; error?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const redirectTo = isSafeRedirectPath(params.next) ? params.next : "/";

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <section className={styles.formPanel}>
          <div className={styles.mobileBrand}>
            <span className={styles.brandIcon} aria-hidden="true">A</span>
            <span>AlRayan Service</span>
          </div>
          <div className={styles.formHeading}>
            <span className={styles.eyebrow}>بوابة الإدارة</span>
            <h1>مرحبًا بعودتك</h1>
            <p>سجّل الدخول لمتابعة مركز الخدمة وإدارة أعمالك.</p>
          </div>
          <LoginForm
            redirectTo={redirectTo}
            showConfigurationError={params.error === "not-configured"}
          />
          <p className={styles.formFooter}>دخول آمن ومخصص لفريق العمل</p>
        </section>

        <aside className={styles.brandPanel}>
          <div className={styles.brandTop}>
            <span className={styles.brandIcon} aria-hidden="true">A</span>
            <div>
              <strong>ALRAYAN</strong>
              <span>AUTO SERVICE CENTER</span>
            </div>
          </div>
          <div className={styles.brandContent}>
            <div className={styles.illustration} aria-hidden="true">
              <svg viewBox="0 0 360 210" fill="none">
                <path d="M56 133h248l-14-49a25 25 0 0 0-23-18H111a26 26 0 0 0-23 16l-32 51Z" />
                <path d="M38 132h284v34a17 17 0 0 1-17 17H55a17 17 0 0 1-17-17v-34Z" />
                <path d="m99 101 17-28a17 17 0 0 1 15-8h32v36H99Zm77-36h69a17 17 0 0 1 16 12l9 24h-94V65Z" />
                <circle cx="98" cy="177" r="25" />
                <circle cx="261" cy="177" r="25" />
                <circle cx="98" cy="177" r="9" />
                <circle cx="261" cy="177" r="9" />
                <path d="M39 142h28m225 0h29" />
              </svg>
              <span className={styles.sparkle}>✦</span>
            </div>
            <span className={styles.panelTag}>كل تفاصيل مركزك في مكان واحد</span>
            <h2>خدمة أفضل،<br />وإدارة أسهل.</h2>
            <p>تابع الطلبات والعملاء والمخزون من لوحة تحكم واحدة مصممة لراحة فريقك.</p>
          </div>
          <div className={styles.panelFooter}>
            <span>ALRAYAN AUTO SERVICE</span>
            <span>© {new Date().getFullYear()}</span>
          </div>
          <span className={styles.decorCircle} aria-hidden="true" />
        </aside>
      </div>
    </div>
  );
}
