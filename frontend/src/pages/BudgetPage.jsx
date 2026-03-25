import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

function BudgetPage() {
  const { token } = useAuth();
  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [error, setError] = useState("");
  const now = new Date();
  const [form, setForm] = useState({
    categoryId: "",
    month: now.getMonth() + 1,
    year: now.getFullYear(),
    limitAmount: ""
  });

  const load = async () => {
    const [cats, b] = await Promise.all([apiRequest("/categories", { token }), apiRequest("/budgets", { token })]);
    setCategories((cats.categories || []).filter((c) => c.type === "EXPENSE"));
    setBudgets(b.budgets || []);
  };

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [token]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/budgets", {
        method: "POST",
        token,
        body: {
          ...form,
          month: Number(form.month),
          year: Number(form.year),
          limitAmount: Number(form.limitAmount)
        }
      });
      setForm((p) => ({ ...p, limitAmount: "" }));
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeBudget = async (id) => {
    if (!window.confirm("Delete budget?")) return;
    await apiRequest(`/budgets/${id}`, { method: "DELETE", token });
    await load();
  };

  return (
    <div className="stack">
      <section className="panel">
        <h3>Set Category Budget</h3>
        <form className="form-grid" onSubmit={submit}>
          <select
            value={form.categoryId}
            onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
            required
          >
            <option value="">Select Expense Category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            max="12"
            placeholder="Month"
            value={form.month}
            onChange={(e) => setForm((p) => ({ ...p, month: e.target.value }))}
            required
          />
          <input
            type="number"
            placeholder="Year"
            value={form.year}
            onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))}
            required
          />
          <input
            type="number"
            placeholder="Limit Amount"
            value={form.limitAmount}
            onChange={(e) => setForm((p) => ({ ...p, limitAmount: e.target.value }))}
            required
          />
          <button className="btn btn-primary" type="submit">
            Save Budget
          </button>
        </form>
        {error && <div className="alert error">{error}</div>}
      </section>

      <section className="panel">
        <h3>Budget vs Actual</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Category</th>
                <th>Month</th>
                <th>Year</th>
                <th>Limit</th>
                <th>Spent</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {budgets.map((b) => (
                <tr key={b._id}>
                  <td>{b.categoryId?.name || "-"}</td>
                  <td>{b.month}</td>
                  <td>{b.year}</td>
                  <td>{b.limitAmount}</td>
                  <td>{b.spentAmount}</td>
                  <td>{b.spentAmount > b.limitAmount ? "Over limit" : "Within limit"}</td>
                  <td>
                    <button className="btn btn-sm btn-danger" onClick={() => removeBudget(b._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default BudgetPage;
