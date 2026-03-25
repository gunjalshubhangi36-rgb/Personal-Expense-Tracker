import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

function CategoriesPage() {
  const { token, isAdmin } = useAuth();
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", type: "EXPENSE", color: "#1f2937", icon: "", isDefault: false });

  const load = async () => {
    const data = await apiRequest("/categories", { token });
    setCategories(data.categories || []);
  };

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [token]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/categories", {
        method: "POST",
        token,
        body: {
          ...form,
          isDefault: isAdmin ? Boolean(form.isDefault) : false
        }
      });
      setForm({ name: "", type: "EXPENSE", color: "#1f2937", icon: "", isDefault: false });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeCategory = async (id) => {
    if (!window.confirm("Delete category?")) return;
    await apiRequest(`/categories/${id}`, { method: "DELETE", token });
    await load();
  };

  return (
    <div className="stack">
      <section className="panel">
        <h3>Create Category</h3>
        <form className="form-grid" onSubmit={submit}>
          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            required
          />
          <select value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}>
            <option value="EXPENSE">Expense</option>
            <option value="INCOME">Income</option>
          </select>
          <input
            placeholder="Color (#hex)"
            value={form.color}
            onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
          />
          <input placeholder="Icon text" value={form.icon} onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))} />
          {isAdmin && (
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={form.isDefault}
                onChange={(e) => setForm((p) => ({ ...p, isDefault: e.target.checked }))}
              />
              Default category (system)
            </label>
          )}
          <button className="btn btn-primary" type="submit">
            Save Category
          </button>
        </form>
        {error && <div className="alert error">{error}</div>}
      </section>

      <section className="panel">
        <h3>Category List</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Color</th>
                <th>Default</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat._id}>
                  <td>{cat.name}</td>
                  <td>{cat.type}</td>
                  <td>
                    <span className="color-chip" style={{ background: cat.color || "#1f2937" }} /> {cat.color}
                  </td>
                  <td>{cat.isDefault ? "Yes" : "No"}</td>
                  <td>
                    <button className="btn btn-sm btn-danger" onClick={() => removeCategory(cat._id)}>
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

export default CategoriesPage;
