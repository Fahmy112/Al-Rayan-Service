"use client";
import { useEffect, useState } from "react";
import styles from "./spares.module.css";

interface Spare {
  _id: string;
  name: string;
  price: number;
  quantity: number;
  category?: string;
}

type EditState = null | { id:string, name:string, price:number };

export default function SparesPage() {
  const [search, setSearch] = useState("");
  const [spares, setSpares] = useState<Spare[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [category, setCategory] = useState("");
  const categories = [
  'زيت الماتور',
  'زيت الفتيس',
  'فلتر الهواء',
  'قلب طلمبة البنزين',
  'فلتر زيت',
  'فلتر تكييف',
  'فلتر زيت فتيس',
  'ماء تبريد',
  'بوجيهات',
  'فلتر بنزين',
  'حشو فلتر زيت',
  'موبينة',
  'مواسير و اخري'
  ];
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | undefined>(undefined);
  const [edit, setEdit] = useState<EditState>(null);
  const [editValue, setEditValue] = useState<{name:string, price:string, category:string, quantity?:string}>({name:"", price:"", category:""});

  async function fetchSpares() {
    setLoading(true);
    const res = await fetch("/api/spares");
    const data = await res.json();
    setSpares(data);
    setLoading(false);
  }

  useEffect(() => { fetchSpares(); }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setMessage(undefined);
    const res = await fetch("/api/spares", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, price, quantity, category })
    });
    const data = await res.json();
    if (data.error) setMessage(data.error);
    else {
  fetchSpares();
  setName(""); setPrice(""); setQuantity(""); setCategory("");
  setMessage("تمت الإضافة بنجاح!");
    }
  }

  async function handleUpdate(id: string, value: Partial<Spare>) {
    await fetch("/api/spares", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...value })
    });
    fetchSpares();
  }

  async function handleDelete(id: string) {
    if (window.confirm("تأكيد حذف القطعة؟")) {
      await fetch("/api/spares", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      fetchSpares();
    }
  }

  function startEdit(sp: Spare) {
    setEdit({ id: sp._id, name: sp.name, price: sp.price });
    setEditValue({ name: sp.name, price: sp.price+"", category: sp.category || "", quantity: sp.quantity+"" });
  }

  async function saveEdit() {
    if (!edit) return;
    const oldSpare = spares.find(s => s._id === edit.id);
    let quantityDiff: number | undefined = undefined;
    if (editValue.quantity !== undefined && oldSpare) {
      const newQty = parseInt(editValue.quantity);
      quantityDiff = newQty - oldSpare.quantity;
    }
    await handleUpdate(edit.id, {
      name: editValue.name,
      price: parseFloat(editValue.price),
      category: editValue.category,
      quantity: quantityDiff !== undefined ? quantityDiff : undefined
    });
    setEdit(null);
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>مخزون قطع الغيار</h1>
      <input
        className={styles.searchInput}
        type="text"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="بحث عن قطعة أو قسم..."
        aria-label="البحث عن قطعة غيار"
      />
      <form onSubmit={handleAdd}>
        <div className={styles.formFields}>
          <input className={styles.control} required value={name} onChange={e=>setName(e.target.value)} placeholder="اسم القطعة" />
          <select className={styles.control} required value={category} onChange={e=>setCategory(e.target.value)}>
            <option value="">اختر القسم...</option>
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
          <input className={styles.control} required type="number" min={0} value={price} onChange={e=>setPrice(e.target.value)} placeholder="السعر" />
          <input className={styles.control} required type="number" min={1} value={quantity} onChange={e=>setQuantity(e.target.value)} placeholder="الكمية" />
          <button className={styles.addButton} type="submit">إضافة</button>
        </div>
        {message && (
          <div className={`${styles.message} ${message.includes('نجاح') ? "" : styles.messageError}`}>
            {message}
          </div>
        )}
      </form>
      {loading ? <div>...يتم التحميل</div> : (
        <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>اسم القطعة</th>
              <th>القسم</th>
              <th>السعر</th>
              <th>الكمية</th>
              <th>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {spares.filter(sp => {
              const q = search.trim().toLowerCase();
              if (!q) return true;
              return sp.name.toLowerCase().includes(q) || (sp.category?.toLowerCase().includes(q));
            }).map(sp => (
              <tr key={sp._id} style={sp.quantity <= 5 ? {background:'#fff1f1', color:'#b63838', fontWeight:'bold'}:{}}>
                <td data-label="اسم القطعة">
                  {edit?.id === sp._id
                    ? <input className={styles.tableControl} value={editValue.name} onChange={e=>setEditValue(v=>({...v,name:e.target.value}))} />
                    : <span>{sp.name}</span> }
                </td>
                <td data-label="القسم">
                  {edit?.id === sp._id
                    ? <select className={styles.tableControl} value={editValue.category} onChange={e=>setEditValue(v=>({...v,category:e.target.value}))}>
                        <option value="">اختر القسم...</option>
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    : <span>{sp.category || '-'}</span> }
                </td>
                <td data-label="السعر">
                  {edit?.id === sp._id
                    ? <input className={styles.tableControl} type="number" min={0} value={editValue.price} onChange={e=>setEditValue(v=>({...v,price:e.target.value}))} />
                    : <span>{sp.price}</span> }
                </td>
                <td data-label="الكمية">
                  {edit?.id === sp._id ? (
                    <input
                      className={styles.tableControl}
                      value={editValue.quantity}
                      onChange={e=>setEditValue(v=>({...v,quantity:e.target.value}))}
                      type="number" min={0}
                    />
                  ) : (
                    <input
                      className={styles.tableControl}
                      value={sp.quantity}
                      type="number" min={0}
                      readOnly
                    />
                  )}
                  {sp.quantity <= 5 && <span className={styles.lowStock}>(منخفض!)</span>}
                </td>
                <td data-label="إجراءات">
                  {edit?.id === sp._id ? (
                    <div className={styles.actions}>
                      <button className={`${styles.actionButton} ${styles.saveButton}`} onClick={saveEdit} type="button">حفظ</button>
                      <button className={`${styles.actionButton} ${styles.cancelButton}`} onClick={()=>setEdit(null)} type="button">إلغاء</button>
                    </div>
                  ) : (
                    <div className={styles.actions}>
                      <button className={styles.actionButton} onClick={()=>startEdit(sp)} type="button">تعديل</button>
                      <button className={`${styles.actionButton} ${styles.deleteButton}`} onClick={()=>handleDelete(sp._id)} type="button">حذف</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {spares.length === 0 && (
              <tr><td colSpan={5} className={styles.empty}>لا يوجد قطع غيار بالمخزن</td></tr>
            )}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
}
