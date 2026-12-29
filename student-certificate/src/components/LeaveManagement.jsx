
import React, { useEffect, useState } from "react";
import API from "../Api";
import "./Components.css";

export default function LeaveManagement() {
  const [employees, setEmployees] = useState([]);
  const [leaves, setLeaves] = useState([]);

  const [form, setForm] = useState({
    employeeId: "",
    fromDate: "",
    toDate: "",
    reason: ""
  });

  const loadData = async () => {
    const [employeeResponse, leaveResponse] = await Promise.all([
      API.get("/employees"),
      API.get("/employees/leave")
    ]);

    setEmployees(employeeResponse.data);
    setLeaves(leaveResponse.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const applyLeave = async (e) => {
    e.preventDefault();

    try {
      await API.post("/employees/leave", {
        ...form,
        employeeId: Number(form.employeeId)
      });

      alert("Leave request submitted!");
      setForm({
        employeeId: "",
        fromDate: "",
        toDate: "",
        reason: ""
      });

      loadData();
    } catch {
      alert("Leave request failed.");
    }
  };

  const updateLeave = async (id, status) => {
    try {
      await API.put(`/employees/leave/${id}/status`, { status });
      loadData();
    } catch {
      alert("Unable to update leave.");
    }
  };

  return (
    <div className="ui-section">
      <h2>Employee Leave Management</h2>

      <form onSubmit={applyLeave}>
        <select
          value={form.employeeId}
          onChange={(e) =>
            setForm({ ...form, employeeId: e.target.value })
          }
          required
        >
          <option value="">Select Employee</option>
          {employees.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.employeeName}
            </option>
          ))}
        </select>

        <label>From Date</label>
        <input
          type="date"
          value={form.fromDate}
          onChange={(e) =>
            setForm({ ...form, fromDate: e.target.value })
          }
          required
        />

        <label>To Date</label>
        <input
          type="date"
          value={form.toDate}
          min={form.fromDate}
          onChange={(e) =>
            setForm({ ...form, toDate: e.target.value })
          }
          required
        />

        <input
          placeholder="Reason for leave"
          value={form.reason}
          onChange={(e) =>
            setForm({ ...form, reason: e.target.value })
          }
          required
        />

        <button type="submit">Submit Leave</button>
      </form>

      <h3>Leave Requests</h3>

      {leaves.map((leave) => (
        <div className="ui-card" key={leave.id}>
          <p>Employee ID: {leave.employeeId}</p>
          <p>From: {leave.fromDate}</p>
          <p>To: {leave.toDate}</p>
          <p>Reason: {leave.reason}</p>
          <p>Status: {leave.status}</p>

          {leave.status === "PENDING" && (
            <>
              <button
                onClick={() => updateLeave(leave.id, "APPROVED")}
              >
                Approve
              </button>

              <button
                onClick={() => updateLeave(leave.id, "REJECTED")}
              >
                Reject
              </button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
