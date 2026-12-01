"use client";
import Link from "next/link";
import styles from "../sidebar.module.css";
import { useEffect, useState } from "react";

const navLinks = [
  { href: "/", icon: "🏠", name: "الرئيسية" },
  { href: "/add", icon: "➕", name: "إضافة طلب جديد" },
  { href: "/requests", icon: "📋", name: "متابعة الطلبات" },
  { href: "/customers", icon: "👤", name: "قائمة العملاء" },
];
const managerLinks = [
  { href: "/accounts", icon: "💰", name: "الحسابات" },
  { href: "/users", icon: "👥", name: "إدارة الحسابات" },
];
const bottomLinks = [
  { href: "/spares", icon: "🛒", name: "إدارة قطع الغيار / المخزون" },
];

export default function Sidebar() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isManager, setIsManager] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session")
      .then(async response => {
        if (!response.ok) throw new Error("تعذر تحميل صلاحيات الحساب.");
        return response.json();
      })
      .then(session => {
        if (active) setIsManager(session.role === "manager");
      })
      .catch(error => {
        console.error("Failed to load account permissions", error);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* Always show toggle button on mobile */}
      <button
        type="button"
        className={styles["menu-toggle"]}
        aria-label={sidebarOpen ? "إغلاق القائمة" : "فتح القائمة"}
        aria-expanded={sidebarOpen}
        aria-controls="main-sidebar"
        onClick={() => setSidebarOpen(o => !o)}
      >{sidebarOpen ? '×' : '☰'}</button>
      {/* Sidebar overlay for mobile */}
      <aside
        id="main-sidebar"
        className={styles.sidebar + (sidebarOpen ? ' ' + styles.open : '')}
      >
        <div className={styles['sidebar-header']}>
          <span role="img" aria-label="gear">⚙️&nbsp;</span>
          <span style={{verticalAlign:'middle'}}>   AlRayan Auto Service</span>
        </div>
        <nav className={styles['sidebar-nav']}>
          {navLinks.map(link => (
            <Link key={link.href} href={link.href} className={styles['sidebar-link']} onClick={() => setSidebarOpen(false)}>
              <span className="icon">{link.icon}</span>
              <span className={sidebarOpen ? styles['show-link-name'] : undefined}>{link.name}</span>
            </Link>
          ))}
          {isManager && managerLinks.map(link => (
            <Link key={link.href} href={link.href} className={styles['sidebar-link']} onClick={() => setSidebarOpen(false)}>
              <span className="icon">{link.icon}</span>
              <span className={sidebarOpen ? styles['show-link-name'] : undefined}>{link.name}</span>
            </Link>
          ))}
          <div className={styles['sidebar-divider']} />
          {bottomLinks.map(link => (
            <Link key={link.href} href={link.href} className={styles['sidebar-link']} onClick={() => setSidebarOpen(false)}>
              <span className="icon">{link.icon}</span>
              <span className={sidebarOpen ? styles['show-link-name'] : undefined}>{link.name}</span>
            </Link>
          ))}
        </nav>
        <div className={styles['sidebar-actions']}>
          <form action="/api/auth/logout" method="post" className={styles['logout-form']}>
            <button type="submit" className={styles['logout-button']}>تسجيل الخروج</button>
          </form>
        </div>
        <div className={styles['sidebar-footer']}>
          © {new Date().getFullYear()} AlRayan Service
        </div>
      </aside>
    </>
  );
}
