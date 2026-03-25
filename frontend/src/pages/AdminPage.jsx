import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

function AdminPage() {
  const { token, isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    const [usersData, analyticsData] = await Promise.all([
      apiRequest("/users/all", { token }),
      apiRequest("/reports/platform-analytics", { token })
    ]);
    setUsers(usersData.users || []);
    setAnalytics(analyticsData);
  };

  useEffect(() => {
    if (!isAdmin) return;
    load().catch((err) => setError(err.message));
  }, [token, isAdmin]);

  if (!isAdmin) return <Navigate to="/dashboard" replace />;

  return (
    <div className="stack">
      <section className="panel">
        <h3>Platform Analytics</h3>
        {analytics ? (
          <div className="stats-grid">
            <article className="stat-card">
              <h4>Total Users</h4>
              <p>{analytics.userCount}</p>
            </article>
            <article className="stat-card">
              <h4>Total Transactions</h4>
              <p>{analytics.transactionCount}</p>
            </article>
            <article className="stat-card">
              <h4>Net Savings</h4>
              <p>{analytics.netSavings}</p>
            </article>
          </div>
        ) : (
          <p>Loading analytics...</p>
        )}
      </section>

      <section className="panel">
        <h3>Users</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Currency</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{u.currency}</td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {error && <div className="alert error">{error}</div>}
    </div>
  );
}

export default AdminPage;
