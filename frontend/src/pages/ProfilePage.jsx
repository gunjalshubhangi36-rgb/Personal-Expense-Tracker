import { useState } from "react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

function ProfilePage() {
  const { token, user, setUser } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    currency: user?.currency || "INR"
  });
  const [password, setPassword] = useState({ currentPassword: "", newPassword: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const updateProfile = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const data = await apiRequest("/users/profile", { method: "PUT", token, body: profile });
      setUser(data.user);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.message);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await apiRequest("/users/change-password", { method: "PUT", token, body: password });
      setPassword({ currentPassword: "", newPassword: "" });
      setMessage("Password changed successfully.");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="stack">
      <section className="panel">
        <h3>Profile</h3>
        <form className="form-grid" onSubmit={updateProfile}>
          <input value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} placeholder="Name" />
          <input value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} placeholder="Phone" />
          <input
            value={profile.currency}
            onChange={(e) => setProfile((p) => ({ ...p, currency: e.target.value }))}
            placeholder="Currency"
          />
          <button className="btn btn-primary" type="submit">
            Update Profile
          </button>
        </form>
      </section>

      <section className="panel">
        <h3>Change Password</h3>
        <form className="form-grid" onSubmit={changePassword}>
          <input
            type="password"
            value={password.currentPassword}
            onChange={(e) => setPassword((p) => ({ ...p, currentPassword: e.target.value }))}
            placeholder="Current Password"
            required
          />
          <input
            type="password"
            value={password.newPassword}
            onChange={(e) => setPassword((p) => ({ ...p, newPassword: e.target.value }))}
            placeholder="New Password"
            required
          />
          <button className="btn btn-primary" type="submit">
            Change Password
          </button>
        </form>
      </section>

      {message && <div className="alert success">{message}</div>}
      {error && <div className="alert error">{error}</div>}
    </div>
  );
}

export default ProfilePage;
