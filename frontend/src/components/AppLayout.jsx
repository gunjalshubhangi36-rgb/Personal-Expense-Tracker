import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AppLayout() {
  const { user, isAdmin, logout } = useAuth();

  return (
    <div className="layout-shell grid min-h-screen lg:grid-cols-[260px_1fr]">
      <aside className="sidebar flex flex-col gap-4 p-5 md:p-7">
        <h1 className="brand">Expense Flow</h1>
        <p className="tagline">Track your money with clarity.</p>
        <nav className="nav-list grid gap-1">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/transactions">Transactions</NavLink>
          <NavLink to="/budgets">Budgets</NavLink>
          <NavLink to="/categories">Categories</NavLink>
          <NavLink to="/profile">Profile</NavLink>
          {isAdmin && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <button className="btn btn-muted mt-auto rounded-xl px-3 py-2" onClick={logout}>
          Logout
        </button>
      </aside>
      <main className="content p-4 md:p-6">
        <header className="topbar mb-4 flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2>Welcome, {user?.name}</h2>
            <p>{user?.email}</p>
          </div>
          <span className="role-chip">{user?.role}</span>
        </header>
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
