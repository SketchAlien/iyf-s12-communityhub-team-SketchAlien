import "../Profile.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Profile.css";

function getSaved(key) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export default function Profile() {
  const [user] = useState(() => getSaved("user"));
  const [bookings] = useState(() => getSaved("bookings") || []);
  const [tab, setTab] = useState("profile");
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (!user) {
    return (
      <div className="profile">
        <h2>Profile Page</h2>
        <p>You are not logged in.</p>
        <button onClick={() => navigate("/login")}>Go to Login</button>
      </div>
    );
  }

  return (
    <div className="profile">
      <div className="profile-header">
        <div className="profile-pic">{user.name ? user.name[0].toUpperCase() : "U"}</div>
        <div className="profile-info">
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <p>Role: {user.role || "user"}</p>
        </div>
      </div>

      <div className="profile-tabs">
        <button className={tab === "profile" ? "active" : ""} onClick={() => setTab("profile")}>Profile</button>
        <button className={tab === "bookings" ? "active" : ""} onClick={() => setTab("bookings")}>My Bookings ({bookings.length})</button>
      </div>

      <div className="profile-content">
        {tab === "profile" ? (
          <div>
            <p><b>Name:</b> {user.name}</p>
            <p><b>Email:</b> {user.email}</p>
            <p><b>Role:</b> {user.role || "user"}</p>
            <button onClick={handleLogout} style={{ marginTop: "20px", padding: "10px 20px", background: "#dc2626", color: "white", border: "none", borderRadius: "8px" }}>
              Logout
            </button>
          </div>
        ) : (
          <div>
            {bookings.length === 0 ? (
              <p>No bookings yet.</p>
            ) : (
              bookings.map((b, i) => (
                <div key={i} style={{ border: "1px solid #ddd", padding: "12px", borderRadius: "8px", marginBottom: "10px" }}>
                  <p><b>{b.propertyName || b.title || "Property"}</b></p>
                  <p>{b.date || ""} - {b.status || "Confirmed"}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}