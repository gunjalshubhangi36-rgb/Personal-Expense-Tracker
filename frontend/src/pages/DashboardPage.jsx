import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

const DASHBOARD_PREFS_KEY = "pet_dashboard_period_v1";

const MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" }
];

const CHART_COLORS = ["#16a34a", "#22c55e", "#14b8a6", "#0ea5e9", "#f97316", "#ef4444", "#f59e0b"];

const safeParse = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const normalizePeriod = (value = {}) => {
  const now = new Date();
  return {
    month: Number(value.month) || now.getMonth() + 1,
    year: Number(value.year) || now.getFullYear()
  };
};

function DashboardPage() {
  const { token } = useAuth();
  const now = new Date();
  const [period, setPeriod] = useState(() => normalizePeriod(safeParse(DASHBOARD_PREFS_KEY, {})));
  const [data, setData] = useState(null);
  const [monthlySummary, setMonthlySummary] = useState(null);
  const [budgetSummary, setBudgetSummary] = useState([]);
  const [categoryReport, setCategoryReport] = useState([]);
  const [trend, setTrend] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem(DASHBOARD_PREFS_KEY, JSON.stringify(period));
  }, [period]);

  useEffect(() => {
    const load = async () => {
      setError("");
      try {
        const [summary, monthly, budget, categoryWise, yearlyTrend] = await Promise.all([
          apiRequest("/reports/dashboard-summary", { token }),
          apiRequest(`/reports/monthly?month=${period.month}&year=${period.year}`, { token }),
          apiRequest(`/budgets/status/summary?month=${period.month}&year=${period.year}`, { token }),
          apiRequest(`/reports/category-wise-expense?month=${period.month}&year=${period.year}`, { token }),
          apiRequest(`/reports/income-vs-expense-trend?year=${period.year}`, { token })
        ]);
        setData(summary);
        setMonthlySummary(monthly);
        setBudgetSummary(budget.summary || []);
        setCategoryReport(categoryWise.report || []);
        setTrend(yearlyTrend.trend || []);
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, [token, period.month, period.year]);

  if (error) return <div className="alert error">{error}</div>;
  if (!data || !monthlySummary) return <div className="panel">Loading dashboard...</div>;

  const pieData = categoryReport.map((item) => ({
    name: item._id,
    value: item.totalExpense
  }));

  const trendData = trend.map((item) => ({
    month: MONTHS[item.month - 1]?.label.slice(0, 3) || `M${item.month}`,
    income: item.income,
    expense: item.expense
  }));

  return (
    <div className="stack grid gap-4">
      <section className="panel rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm md:p-5">
        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <h3 className="mb-1">Report Period</h3>
            <p className="text-sm text-slate-600">Monthly cards and pie chart follow this period.</p>
          </div>
          <select
            className="rounded-xl border border-slate-300 px-3 py-2"
            value={period.month}
            onChange={(e) => setPeriod((prev) => ({ ...prev, month: Number(e.target.value) }))}
          >
            {MONTHS.map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>
          <input
            className="rounded-xl border border-slate-300 px-3 py-2"
            type="number"
            min={2000}
            max={2100}
            value={period.year}
            onChange={(e) => setPeriod((prev) => ({ ...prev, year: Number(e.target.value || now.getFullYear()) }))}
          />
        </div>
      </section>

      <section className="stats-grid grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <article className="stat-card rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
          <h3>Monthly Income</h3>
          <p>{monthlySummary.totalIncome}</p>
        </article>
        <article className="stat-card danger rounded-2xl border border-rose-100 bg-rose-50 p-4">
          <h3>Monthly Expense</h3>
          <p>{monthlySummary.totalExpense}</p>
        </article>
        <article className="stat-card success rounded-2xl border border-teal-100 bg-teal-50 p-4">
          <h3>Monthly Balance</h3>
          <p>{monthlySummary.savings}</p>
        </article>
        <article className="stat-card rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <h3>Lifetime Balance</h3>
          <p>{data.savings}</p>
        </article>
      </section>

      <section className="panel rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm md:p-5">
        <h3>Latest Transactions</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {data.latestTransactions?.map((t) => (
                <tr key={t._id}>
                  <td>{t.title}</td>
                  <td>{t.type}</td>
                  <td>{t.categoryId?.name || "-"}</td>
                  <td>{t.amount}</td>
                  <td>{new Date(t.transactionDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="two-col grid gap-4 lg:grid-cols-2">
        <article className="panel rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm md:p-5">
          <h3>Budget Usage</h3>
          {budgetSummary.length === 0 && <p className="muted">No budgets available.</p>}
          {budgetSummary.map((item) => (
            <div key={item.id} className="bar-item">
              <div className="bar-head">
                <span>{item.category?.name || "Unknown"}</span>
                <span>
                  {item.spentAmount}/{item.limitAmount}
                </span>
              </div>
              <div className="bar-track">
                <div
                  className={item.status === "OVER_LIMIT" ? "bar-fill danger" : "bar-fill"}
                  style={{ width: `${Math.min(item.usagePercent, 100)}%` }}
                />
              </div>
            </div>
          ))}
        </article>

        <article className="panel rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm md:p-5">
          <h3>Category-wise Expense (Pie)</h3>
          {pieData.length === 0 && <p className="muted">No expense report for this month.</p>}
          {pieData.length > 0 && (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={95} label>
                    {pieData.map((entry, index) => (
                      <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>
      </section>

      <section className="panel rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm md:p-5">
        <h3>Income vs Expense Trend (Bar)</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="income" fill="#16a34a" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expense" fill="#ef4444" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 text-sm text-slate-600">
          Showing yearly trend for {period.year} with monthly income and expense totals.
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;
