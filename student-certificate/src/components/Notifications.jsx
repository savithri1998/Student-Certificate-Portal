
import React, { useEffect, useState } from "react";
import API from "../Api";
import "./Components.css";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    API.get("/notifications")
      .then((response) => setNotifications(response.data))
      .catch((error) => console.error(error));
  }, []);

  return (
    <div className="ui-section">
      <h2>Notifications</h2>

      {notifications.length === 0 && (
        <p>No notifications available.</p>
      )}

      {notifications.map((notification) => (
        <div className="ui-card" key={notification.id}>
          <p>{notification.message}</p>
          <small>
            {notification.createdAt
              ? new Date(notification.createdAt).toLocaleString()
              : ""}
          </small>
        </div>
      ))}
    </div>
  );
}
