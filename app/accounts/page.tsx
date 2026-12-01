"use client";
import { useEffect, useState } from "react";
import styles from "./accounts.module.css";

const filterOptions = [
  { label: "يومي", value: "day" },
  { label: "أسبوعي", value: "week" }
];

export default function AccountsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [filter, setFilter] = useState("day");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [week, setWeek] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    return d.toISOString().slice(0, 10);
  });
  const [totals, setTotals] = useState({
    repair: 0,
    netRkha: 0,
    netExternal: 0,
    rkha: 0,
    external: 0,
    profitRkha: 0,
    profitExternal: 0,
    total: 0
  });

  useEffect(() => {
    fetch("/api/requests").then(r => r.json()).then(data => setRequests(data));
  }, []);

  useEffect(() => {
    let filtered = requests;
    if (filter === "day") {
      filtered = requests.filter(r => {
        const d = new Date(r.createdAt);
        return d.toISOString().slice(0, 10) === date;
      });
    } else if (filter === "week") {
      const start = new Date(week);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      filtered = requests.filter(r => {
        const d = new Date(r.createdAt);
        return d >= start && d <= end;
      });
    }
    setTotals({
      repair: filtered.reduce((sum, r) => sum + (Number(r.repairCost) || 0), 0),
      netRkha: filtered.reduce((sum, r) => sum + (Number(r.netPurchasesRkha) || 0), 0),
      netExternal: filtered.reduce((sum, r) => sum + (Number(r.netPurchasesExternal) || 0), 0),
      rkha: filtered.reduce((sum, r) => sum + (Number(r.purchasesRkha) || 0), 0),
      external: filtered.reduce((sum, r) => sum + (Number(r.purchasesExternal) || 0), 0),
      profitRkha: filtered.reduce((sum, r) => {
        const rkha = Number(r.purchasesRkha);
        const netRkha = Number(r.netPurchasesRkha);
        if (!isNaN(rkha) && !isNaN(netRkha) && rkha && netRkha) {
          return sum + (rkha - netRkha);
        }
        return sum;
      }, 0),
      profitExternal: filtered.reduce((sum, r) => {
        const ext = Number(r.purchasesExternal);
        const netExt = Number(r.netPurchasesExternal);
        if (!isNaN(ext) && !isNaN(netExt) && ext && netExt) {
          return sum + (ext - netExt);
        }
        return sum;
      }, 0),
      total: filtered.reduce((sum, r) => sum + (Number(r.total) || 0), 0)
    });
  }, [requests, filter, date, week]);

  const metrics = [
    { label: "إجمالي الطلبات", value: totals.total, primary: true },
    { label: "إجمالي المصنعيات", value: totals.repair },
    { label: "إجمالي صافي مشتريات رخا", value: totals.netRkha },
    { label: "إجمالي صافي المشتريات الخارجية", value: totals.netExternal },
    { label: "مشتريات رخا", value: totals.rkha },
    { label: "مشتريات خارجية", value: totals.external },
    { label: "إجمالي مكسب رخا", value: totals.profitRkha, profit: true },
    { label: "إجمالي مكسب مشتريات خارجية", value: totals.profitExternal, profit: true },
  ];

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>الحسابات</h1>
      <div className={styles.filterBar}>
        <span className={styles.filterLabel}>الفترة:</span>
        <select aria-label="فترة عرض الحسابات" className={styles.control} value={filter} onChange={e => setFilter(e.target.value)}>
          {filterOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
        {filter === "day" && (
          <input aria-label="تاريخ الحسابات" className={styles.control} type="date" value={date} onChange={e => setDate(e.target.value)} />
        )}
        {filter === "week" && (
          <input aria-label="بداية أسبوع الحسابات" className={styles.control} type="date" value={week} onChange={e => setWeek(e.target.value)} />
        )}
      </div>
      <div className={styles.metrics}>
        {metrics.map((metric) => (
          <article
            key={metric.label}
            className={`${styles.metric} ${metric.primary ? styles.metricPrimary : ""} ${metric.profit ? styles.metricProfit : ""}`}
          >
            <span className={styles.metricLabel}>{metric.label}</span>
            <strong className={styles.metricValue}>{metric.value} ج</strong>
          </article>
        ))}
      </div>
    </div>
  );
}
