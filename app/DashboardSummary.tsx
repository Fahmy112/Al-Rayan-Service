"use client";
import { useEffect, useState } from "react";
import React from "react";
import styles from "./home.module.css";

export default function DashboardSummary() {
  const [summary, setSummary] = useState({ new: 0, inprogress: 0, done: 0, unpaid: 0 });
  const [error, setError] = useState("");
  const [showUnpaid, setShowUnpaid] = useState(false);
  const [showInprogress, setShowInprogress] = useState(false);
  const [unpaidRequests, setUnpaidRequests] = useState<any[]>([]);
  const [inprogressRequests, setInprogressRequests] = useState<any[]>([]);

  async function fetchSummary() {
    try {
      const res = await fetch("/api/requests");
      if (!res.ok) throw new Error(`API status ${res.status}`);
      const requests = await res.json();
      setSummary({
        new: requests.filter((r: any) => r.status === "جديد").length,
        inprogress: requests.filter((r: any) => r.status === "تحت الإصلاح").length,
        done: requests.filter((r: any) => r.status === "تم التسليم").length,
        unpaid: requests.filter((r: any) => !r.paymentStatus || r.paymentStatus === "لم يتم").length,
      });
      setUnpaidRequests(requests.filter((r: any) => !r.paymentStatus || r.paymentStatus === "لم يتم"));
      setInprogressRequests(requests.filter((r: any) => r.status === "تحت الإصلاح"));
      setError("");
    } catch (err) {
      setError("API connection error");
      setSummary({ new: 0, inprogress: 0, done: 0, unpaid: 0 });
    }
  }

  useEffect(() => {
    fetchSummary();
  }, []);

  return (
    <section>
      <h2 className={styles.summaryTitle}>ملخص الحالات</h2>
      {error && <div style={{color:'red'}}>خطأ في جلب البيانات: {error}</div>}
      <div className={styles.summaryCards}>
        <div className={styles.summaryCard}>
          <span>الطلبات الجديدة</span>
          <strong>{summary.new}</strong>
        </div>
        <button
          type="button"
          className={`${styles.summaryCard} ${styles.summaryCardButton} ${showInprogress ? styles.summaryCardActive : ""}`}
          onClick={() => setShowInprogress(v => !v)}
          aria-pressed={showInprogress}
        >
          <span>تحت الإصلاح</span>
          <strong>{summary.inprogress}</strong>
        </button>
        <div className={styles.summaryCard}>
          <span>تم التسليم</span>
          <strong>{summary.done}</strong>
        </div>
        <button
          type="button"
          className={`${styles.summaryCard} ${styles.summaryCardButton} ${styles.summaryCardUnpaid}`}
          onClick={() => setShowUnpaid(u => !u)}
          aria-pressed={showUnpaid}
        >
          <span>طلبات غير مدفوعة</span>
          <strong>{summary.unpaid} <span aria-hidden="true">⏳</span></strong>
        </button>
      </div>
      {showUnpaid && (
        <div className={styles.detailsPanel} style={{background:'#fff3f2', borderColor:'#e34a4a'}}>
          <h3 style={{color:'#e34a4a'}}>الطلبات غير المدفوعة</h3>
          {unpaidRequests.length === 0 ? <div>لا يوجد طلبات غير مدفوعة</div> : (
            <div className={styles.detailsTableWrap}>
            <table className={styles.detailsTable}>
              <thead>
                <tr>
                  <th>اسم العميل</th>
                  <th>الهاتف</th>
                  <th>السيارة</th>
                  <th>الإجمالي</th>
                  <th>المبلغ المتبقي</th>
                  <th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {unpaidRequests.map((r, i) => (
                  <tr key={r._id} style={{background:i%2?'#fff':'#ffeaea'}}>
                    <td>{r.customerName}</td>
                    <td>{r.phone}</td>
                    <td>{r.carType} {r.carModel}</td>
                    <td>{r.total || '-'}</td>
                    <td style={{color:'#e34a4a',fontWeight:'bold'}}>{r.remainingAmount || '-'}</td>
                    <td>{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>
      )}

      {showInprogress && (
        <div className={styles.detailsPanel} style={{background:'#f0f4ff', borderColor:'#328bcf'}}>
          <h3 style={{color:'#328bcf'}}>الطلبات تحت الإصلاح</h3>
          {inprogressRequests.length === 0 ? <div>لا يوجد طلبات تحت الإصلاح</div> : (
            <div className={styles.detailsTableWrap}>
            <table className={styles.detailsTable}>
              <thead>
                <tr>
                  <th>اسم العميل</th>
                  <th>الهاتف</th>
                  <th>السيارة</th>
                  <th>الإجمالي</th>
                  <th>المبلغ المتبقي</th>
                  <th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {inprogressRequests.map((r, i) => (
                  <tr key={r._id} style={{background:i%2?'#fff':'#e6f0ff'}}>
                    <td>{r.customerName}</td>
                    <td>{r.phone}</td>
                    <td>{r.carType} {r.carModel}</td>
                    <td>{r.total || '-'}</td>
                    <td style={{color:'#328bcf',fontWeight:'bold'}}>{r.remainingAmount || '-'}</td>
                    <td>{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
