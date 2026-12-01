"use client";
import DashboardSummary from "./DashboardSummary";
import styles from "./home.module.css";

export default function Home() {
  return (
    <div className={styles.home}>
      <h1 className={styles.title}>Welcome To AlRayan Auto Service</h1>
      <DashboardSummary />
    </div>
  );
}
