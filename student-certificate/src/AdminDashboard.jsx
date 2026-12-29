
import React, { useEffect, useState } from "react";
import API from "./Api";
import "./AdminDashboard.css";

import Tracking from "./components/Tracking";
import EmployeeManagement from "./components/EmployeeManagement";
import LeaveManagement from "./components/LeaveManagement";
import Notifications from "./components/Notifications";

function AdminDashboard({ onBack }) {
  const [students, setStudents] = useState([]);

  // Dashboard pagination
  const [recentStudents, setRecentStudents] = useState([]);
  const [dashboardPage, setDashboardPage] = useState(0);
  const [dashboardTotalPages, setDashboardTotalPages] = useState(0);

  // Applications pagination
  const [paginatedStudents, setPaginatedStudents] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [activeTab, setActiveTab] = useState("Dashboard");

  const studentsPerPage = 5;

  // Load all students for dashboard statistics
  const loadStudents = async () => {
    try {
      const response = await API.get("/students");
      setStudents(response.data);
    } catch (error) {
      console.error("Unable to load applications", error);
    }
  };

  // Dashboard Recent Applications pagination
  const loadDashboardRecentStudents = async (page) => {
    try {
      const response = await API.get(
        `/students/page?page=${page}&size=${studentsPerPage}`
      );

      const data = response.data;

      setRecentStudents(data.content);
      setDashboardTotalPages(data.totalPages);
      setDashboardPage(data.number);
    } catch (error) {
      console.error("Unable to load dashboard applications", error);
    }
  };

  // Applications pagination
  const loadPaginatedStudents = async (page) => {
    try {
      const response = await API.get(
        `/students/page?page=${page}&size=${studentsPerPage}`
      );

      const data = response.data;

      setPaginatedStudents(data.content);
      setTotalPages(data.totalPages);
      setCurrentPage(data.number);
    } catch (error) {
      console.error("Unable to load paginated applications", error);
    }
  };

  // Load data based on active tab and page
  useEffect(() => {
    if (activeTab === "Dashboard") {
      loadStudents();
      loadDashboardRecentStudents(dashboardPage);
    }

    if (activeTab === "Applications") {
      loadPaginatedStudents(currentPage);
    }
  }, [activeTab, currentPage, dashboardPage]);

  // Update application status
  const updateStatus = async (id, status) => {
    try {
      await API.put(`/students/${id}/status`, { status });

      alert("Application status updated successfully!");

      if (activeTab === "Dashboard") {
        await loadStudents();
        await loadDashboardRecentStudents(dashboardPage);
      }

      if (activeTab === "Applications") {
        await loadStudents();
        await loadPaginatedStudents(currentPage);
      }
    } catch (error) {
      console.error("Status update failed", error);
      alert("Status update failed.");
    }
  };

  // Status count
  const count = (status) =>
    students.filter((s) => s.status === status).length;

  // Dashboard previous page
  const handleDashboardPreviousPage = () => {
    if (dashboardPage > 0) {
      setDashboardPage((prev) => prev - 1);
    }
  };

  // Dashboard next page
  const handleDashboardNextPage = () => {
    if (dashboardPage < dashboardTotalPages - 1) {
      setDashboardPage((prev) => prev + 1);
    }
  };

  // Applications previous page
  const handlePreviousPage = () => {
    if (currentPage > 0) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  // Applications next page
  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  return (
    <div className="admin-dashboard">

      <aside className="admin-sidebar">
        <h2>CampusConnect</h2>
        <p>Admin Panel</p>

        <nav>
          {[
            "Dashboard",
            "Applications",
            "Employees",
            "Leave Management",
            "Notifications",
            "Tracking"
          ].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`admin-nav-link ${
                activeTab === tab ? "active" : ""
              }`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="admin-nav-link"
          onClick={onBack}
        >
          Student Portal
        </button>
      </aside>

      <main className="admin-main">

        <header className="admin-header">
          <h1>{activeTab}</h1>
        </header>

        {/* Dashboard */}
        {activeTab === "Dashboard" && (
          <>
            <div className="admin-stats">

              <div className="stat-card">
                <h3>Total Applications</h3>
                <h2>{students.length}</h2>
              </div>

              {["RECEIVED", "CHECKED", "SIGNED", "READY"].map(
                (status) => (
                  <div className="stat-card" key={status}>
                    <h3>{status}</h3>
                    <h2>{count(status)}</h2>
                  </div>
                )
              )}

            </div>

            <section className="applications-section">
              <h2>Recent Applications</h2>

              <ApplicationTable
                students={recentStudents}
                updateStatus={updateStatus}
              />

              {/* Dashboard Pagination */}
              {dashboardTotalPages > 0 && (
                <div className="pagination">

                  <button
                    type="button"
                    className="pagination-arrow"
                    onClick={handleDashboardPreviousPage}
                    disabled={dashboardPage === 0}
                  >
                    &lt;
                  </button>

                  <span className="current-page">
                    {dashboardPage + 1}
                  </span>

                  <button
                    type="button"
                    className="pagination-arrow"
                    onClick={handleDashboardNextPage}
                    disabled={
                      dashboardPage >= dashboardTotalPages - 1
                    }
                  >
                    &gt;
                  </button>

                </div>
              )}
            </section>
          </>
        )}

        {/* Applications with Backend Pagination */}
        {activeTab === "Applications" && (
          <section className="applications-section">

            <h2>All Applications</h2>

            <ApplicationTable
              students={paginatedStudents}
              updateStatus={updateStatus}
            />

            {/* Applications Pagination */}
            {totalPages > 0 && (
              <div className="pagination">

                <button
                  type="button"
                  className="pagination-arrow"
                  onClick={handlePreviousPage}
                  disabled={currentPage === 0}
                >
                  &lt;
                </button>

                <span className="current-page">
                  {currentPage + 1}
                </span>

                <button
                  type="button"
                  className="pagination-arrow"
                  onClick={handleNextPage}
                  disabled={currentPage >= totalPages - 1}
                >
                  &gt;
                </button>

              </div>
            )}

          </section>
        )}

        {activeTab === "Tracking" && <Tracking />}

        {activeTab === "Employees" && <EmployeeManagement />}

        {activeTab === "Leave Management" && <LeaveManagement />}

        {activeTab === "Notifications" && <Notifications />}

      </main>
    </div>
  );
}

// Application Table
function ApplicationTable({ students, updateStatus }) {
  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Student Name</th>
            <th>Roll Number</th>
            <th>Course</th>
            <th>Year</th>
            <th>Email</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <td>{student.id}</td>
              <td>{student.studentName}</td>
              <td>{student.rollNumber}</td>
              <td>{student.course}</td>
              <td>{student.year}</td>
              <td>{student.email}</td>

              <td>
                <select
                  className="status"
                  value={student.status || "RECEIVED"}
                  onChange={(e) =>
                    updateStatus(student.id, e.target.value)
                  }
                >
                  <option value="RECEIVED">RECEIVED</option>
                  <option value="CHECKED">CHECKED</option>
                  <option value="SIGNED">SIGNED</option>
                  <option value="READY">READY</option>
                </select>
              </td>
            </tr>
          ))}

          {students.length === 0 && (
            <tr>
              <td colSpan="7">No applications found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default AdminDashboard;
