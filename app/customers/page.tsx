"use client";
import { useEffect, useState } from "react";
import styles from "./customers.module.css";

interface Customer {
  customerName: string;
  phone: string;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function fetchCustomers() {
      setLoading(true);
      const res = await fetch("/api/requests");
      const data = await res.json();
      // استخراج العملاء الفريدين بناءً على الاسم ورقم الهاتف
      const unique: Record<string, Customer> = {};
      data.forEach((r: any) => {
        if (r.customerName && r.phone) {
          const key = r.customerName + "-" + r.phone;
          unique[key] = { customerName: r.customerName, phone: r.phone };
        }
      });
      setCustomers(Object.values(unique));
      setLoading(false);
    }
    fetchCustomers();
  }, []);

  // فلترة العملاء حسب البحث
  const filtered = search.trim()
    ? customers.filter(c => c.customerName.toLowerCase().includes(search.trim().toLowerCase()))
    : customers;

  return (
    <div className={styles.wrapper}>
      <h1 className={styles.pageTitle}>قائمة العملاء</h1>
      <div className={styles.searchWrap}>
        <input
          className={styles.searchInput}
          aria-label="البحث باسم العميل"
          type="text"
          placeholder="🔍 بحث باسم العميل..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      {loading ? (
        <div className={styles.status}>...يتم التحميل</div>
      ) : filtered.length === 0 ? (
        <div className={`${styles.status} ${styles.empty}`}>لا يوجد عملاء</div>
      ) : (
        <div className={styles.tableWrap}>
        <table className={styles.table} aria-label="قائمة العملاء">
          <thead>
            <tr>
              <th>اسم العميل</th>
              <th>رقم الهاتف</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c, i) => (
              <tr key={i}>
                <td data-label="اسم العميل">{c.customerName}</td>
                <td data-label="رقم الهاتف">
                  <a
                    href={`https://wa.me/2${c.phone.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.phoneLink}
                  >
                    {c.phone}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
}
