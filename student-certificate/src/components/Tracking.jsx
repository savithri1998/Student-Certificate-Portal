
import React, { useState } from "react";
import API from "../Api";
import "./Components.css";

export default function Tracking() {
  const [rollNumber, setRollNumber] = useState("");
  const [student, setStudent] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");

  const track = async (e) => {
    e.preventDefault();
    setStudent(null);
    setHistory([]);
    setError("");

    try {
      const result = await API.get(
        `/students/track/${encodeURIComponent(rollNumber.trim())}`
      );

      setStudent(result.data);

      const historyResult = await API.get(
        `/students/${result.data.id}/history`
      );

      setHistory(historyResult.data);
    } catch {
      setError("Application not found. Please check your roll number.");
    }
  };

  return (
    <div className="ui-section">
      <h2>Track Certificate Application</h2>
      <p>Enter your roll number to check your application status.</p>

      <form onSubmit={track}>
        <input
          value={rollNumber}
          onChange={(e) => setRollNumber(e.target.value)}
          placeholder="Enter Roll Number"
          required
        />
        <button type="submit">Track</button>
      </form>

      {error && <p className="ui-error">{error}</p>}

      {student && (
        <div className="ui-card">
          <h3>Application Details</h3>
          <p><b>Name:</b> {student.studentName}</p>
          <p><b>Roll Number:</b> {student.rollNumber}</p>
          <p><b>Course:</b> {student.course}</p>
          <p><b>Status:</b> {student.status}</p>

          <h3>Application History</h3>
          {history.map((item) => (
            <div key={item.id} className="history-item">
              {item.oldStatus || "Application Created"}
              {" → "}
              {item.newStatus}
              <small>
                {item.changedAt
                  ? new Date(item.changedAt).toLocaleString()
                  : ""}
              </small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
