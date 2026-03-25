import { useEffect, useState } from "react";
import { apiRequest, API_BASE_URL } from "../api/client";
import { useAuth } from "../context/AuthContext";

const STORAGE_KEYS = {
  filters: "pet_transaction_filters_v1",
  form: "pet_transaction_form_v1",
  cache: "pet_transaction_cache_v1"
};

const initialForm = {
  title: "",
  amount: "",
  type: "EXPENSE",
  categoryId: "",
  paymentMode: "UPI",
  transactionDate: "",
  note: "",
  receiptImage: ""
};

const initialFilters = {
  search: "",
  type: "",
  paymentMode: "",
  startDate: "",
  endDate: "",
  categoryIds: []
};

const normalizeFilters = (value = {}) => ({
  search: value.search || "",
  type: value.type || "",
  paymentMode: value.paymentMode || "",
  startDate: value.startDate || "",
  endDate: value.endDate || "",
  categoryIds: Array.isArray(value.categoryIds) ? value.categoryIds : []
});

const safeParse = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

function TransactionsPage() {
  const { token } = useAuth();
  const [transactions, setTransactions] = useState(() => safeParse(STORAGE_KEYS.cache, []));
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(() => safeParse(STORAGE_KEYS.form, initialForm));
  const [filters, setFilters] = useState(() => normalizeFilters(safeParse(STORAGE_KEYS.filters, initialFilters)));
  const [editingId, setEditingId] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    const qs = new URLSearchParams({
      search: filters.search,
      type: filters.type,
      paymentMode: filters.paymentMode,
      startDate: filters.startDate,
      endDate: filters.endDate
    });
    const [trx, cats] = await Promise.all([
      apiRequest(`/transactions?${qs.toString()}`, { token }),
      apiRequest("/categories", { token })
    ]);
    const nextTransactions = trx.transactions || [];
    setTransactions(nextTransactions);
    setCategories(cats.categories || []);
    localStorage.setItem(STORAGE_KEYS.cache, JSON.stringify(nextTransactions));
  };

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [token]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.filters, JSON.stringify(filters));
  }, [filters]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.form, JSON.stringify(form));
  }, [form]);

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const body = {
        ...form,
        amount: Number(form.amount)
      };

      if (editingId) {
        await apiRequest(`/transactions/${editingId}`, { method: "PUT", token, body });
      } else {
        await apiRequest("/transactions", { method: "POST", token, body });
      }

      setForm(initialForm);
      setEditingId("");
      localStorage.removeItem(STORAGE_KEYS.form);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    await apiRequest(`/transactions/${id}`, { method: "DELETE", token });
    await load();
  };

  const onEdit = (trx) => {
    setEditingId(trx._id);
    setForm({
      title: trx.title,
      amount: trx.amount,
      type: trx.type,
      categoryId: trx.categoryId?._id || trx.categoryId,
      paymentMode: trx.paymentMode,
      transactionDate: trx.transactionDate?.slice(0, 10) || "",
      note: trx.note || "",
      receiptImage: trx.receiptImage || ""
    });
  };

  const uploadReceipt = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("receipt", file);

    try {
      const data = await apiRequest("/transactions/upload-receipt", {
        method: "POST",
        token,
        body: formData,
        isFormData: true
      });
      setForm((prev) => ({ ...prev, receiptImage: data.receiptImage }));
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleCategoryTag = (categoryId) => {
    setFilters((prev) => ({
      ...prev,
      categoryIds: prev.categoryIds.includes(categoryId)
        ? prev.categoryIds.filter((id) => id !== categoryId)
        : [...prev.categoryIds, categoryId]
    }));
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setError("");
  };

  const visibleCategories = categories.filter((c) => (filters.type ? c.type === filters.type : true));

  const filteredTransactions = transactions.filter((trx) => {
    if (filters.categoryIds.length === 0) return true;
    const id = trx.categoryId?._id || trx.categoryId;
    return filters.categoryIds.includes(id);
  });

  return (
    <div className="stack grid gap-4">
      <section className="panel rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm md:p-5">
        <h3>{editingId ? "Edit Transaction" : "Add Transaction"}</h3>
        <form className="form-grid grid gap-3 sm:grid-cols-2 lg:grid-cols-4" onSubmit={submit}>
          <input
            className="rounded-xl border border-slate-300 px-3 py-2"
            name="title"
            placeholder="Title"
            value={form.title}
            onChange={onChange}
            required
          />
          <input
            className="rounded-xl border border-slate-300 px-3 py-2"
            name="amount"
            type="number"
            placeholder="Amount"
            value={form.amount}
            onChange={onChange}
            required
          />
          <select className="rounded-xl border border-slate-300 px-3 py-2" name="type" value={form.type} onChange={onChange}>
            <option value="EXPENSE">Expense</option>
            <option value="INCOME">Income</option>
          </select>
          <select
            className="rounded-xl border border-slate-300 px-3 py-2"
            name="categoryId"
            value={form.categoryId}
            onChange={onChange}
            required
          >
            <option value="">Select Category</option>
            {categories
              .filter((c) => c.type === form.type)
              .map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
          </select>
          <select
            className="rounded-xl border border-slate-300 px-3 py-2"
            name="paymentMode"
            value={form.paymentMode}
            onChange={onChange}
          >
            <option value="UPI">UPI</option>
            <option value="CASH">Cash</option>
            <option value="CARD">Card</option>
            <option value="BANK">Bank</option>
          </select>
          <input
            className="rounded-xl border border-slate-300 px-3 py-2"
            name="transactionDate"
            type="date"
            value={form.transactionDate}
            onChange={onChange}
            required
          />
          <input
            className="rounded-xl border border-slate-300 px-3 py-2"
            name="note"
            placeholder="Note"
            value={form.note}
            onChange={onChange}
          />
          <input className="rounded-xl border border-slate-300 px-3 py-2" type="file" accept="image/*" onChange={uploadReceipt} />
          {form.receiptImage && (
            <a
              className="inline-flex items-center rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
              href={`${API_BASE_URL.replace("/api", "")}${form.receiptImage}`}
              target="_blank"
              rel="noreferrer"
            >
              View Receipt
            </a>
          )}
          {error && <div className="alert error">{error}</div>}
          <button className="btn btn-primary rounded-xl bg-emerald-600 px-3 py-2 text-white hover:bg-emerald-700" type="submit">
            {editingId ? "Update" : "Create"}
          </button>
        </form>
      </section>

      <section className="panel rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm md:p-5">
        <h3>Filter Transactions</h3>
        <div className="form-grid grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            className="rounded-xl border border-slate-300 px-3 py-2"
            placeholder="Search by title"
            value={filters.search}
            onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
          />
          <select
            className="rounded-xl border border-slate-300 px-3 py-2"
            value={filters.type}
            onChange={(e) => setFilters((p) => ({ ...p, type: e.target.value, categoryIds: [] }))}
          >
            <option value="">All Types</option>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>
          <select
            className="rounded-xl border border-slate-300 px-3 py-2"
            value={filters.paymentMode}
            onChange={(e) => setFilters((p) => ({ ...p, paymentMode: e.target.value }))}
          >
            <option value="">All Modes</option>
            <option value="UPI">UPI</option>
            <option value="CASH">Cash</option>
            <option value="CARD">Card</option>
            <option value="BANK">Bank</option>
          </select>
          <input
            className="rounded-xl border border-slate-300 px-3 py-2"
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters((p) => ({ ...p, startDate: e.target.value }))}
          />
          <input
            className="rounded-xl border border-slate-300 px-3 py-2"
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters((p) => ({ ...p, endDate: e.target.value }))}
          />
          <button className="btn rounded-xl px-3 py-2" onClick={() => load().catch((err) => setError(err.message))}>
            Apply
          </button>
          <button className="btn rounded-xl px-3 py-2" onClick={clearFilters}>
            Clear
          </button>
        </div>
        <div className="mt-4">
          <p className="mb-2 text-sm font-medium text-slate-600">Category Tags</p>
          <div className="flex flex-wrap gap-2">
            {visibleCategories.map((cat) => {
              const active = filters.categoryIds.includes(cat._id);
              return (
                <button
                  key={cat._id}
                  type="button"
                  className={`rounded-full border px-3 py-1 text-sm ${
                    active ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300 bg-white text-slate-700"
                  }`}
                  onClick={() => toggleCategoryTag(cat._id)}
                >
                  {cat.name}
                </button>
              );
            })}
            {visibleCategories.length === 0 && <span className="text-sm text-slate-500">No categories found.</span>}
          </div>
        </div>
      </section>

      <section className="panel rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm md:p-5">
        <h3>Transactions</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Mode</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((trx) => (
                <tr key={trx._id}>
                  <td>{trx.title}</td>
                  <td>{trx.type}</td>
                  <td>{trx.categoryId?.name || "-"}</td>
                  <td>{trx.amount}</td>
                  <td>{trx.paymentMode}</td>
                  <td>{new Date(trx.transactionDate).toLocaleDateString()}</td>
                  <td className="actions">
                    <button className="btn btn-sm" onClick={() => onEdit(trx)}>
                      Edit
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => onDelete(trx._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-slate-500">
                    No transactions match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default TransactionsPage;
