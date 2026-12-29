
import React, { useEffect, useState } from "react";
import API from "../Api";
import "./Components.css";

export default function EmployeeManagement() {
  const [employees, setEmployees] = useState([]);

  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const employeesPerPage = 5;

  const [form, setForm] = useState({
    employeeName: "",
    email: "",
    department: ""
  });

  const loadEmployees = async (page = 0) => {
    try {
      const response = await API.get(
        `/employees/page?page=${page}&size=${employeesPerPage}`
      );

      setEmployees(response.data.content);
      setCurrentPage(response.data.number);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error("Unable to load employees", error);
    }
  };

  useEffect(() => {
    loadEmployees(0);
  }, []);

  const addEmployee = async (e) => {
    e.preventDefault();

    try {
      await API.post("/employees", form);

      setForm({
        employeeName: "",
        email: "",
        department: ""
      });

      loadEmployees(0);
      alert("Employee added successfully!");
    } catch (error) {
      console.error(error);
      alert("Unable to add employee.");
    }
  };

  const previousPage = () => {
    if (currentPage > 0) {
      loadEmployees(currentPage - 1);
    }
  };

  const nextPage = () => {
    if (currentPage < totalPages - 1) {
      loadEmployees(currentPage + 1);
    }
  };

  return (
    <div className="ui-section">
      <h2>Employee Management</h2>

      <form onSubmit={addEmployee}>
        <input
          placeholder="Employee Name"
          value={form.employeeName}
          onChange={(e) =>
            setForm({ ...form, employeeName: e.target.value })
          }
          required
        />

        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
          required
        />

        <input
          placeholder="Department"
          value={form.department}
          onChange={(e) =>
            setForm({ ...form, department: e.target.value })
          }
          required
        />

        <button type="submit">Add Employee</button>
      </form>

      <h3>Employee List</h3>

      <div className="ui-table-wrapper">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {employees.length > 0 ? (
              employees.map((employee) => (
                <tr key={employee.id}>
                  <td>{employee.id}</td>
                  <td>{employee.employeeName}</td>
                  <td>{employee.email}</td>
                  <td>{employee.department}</td>
                  <td>
                    {employee.active ? "Active" : "Inactive"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" style={{ textAlign: "center" }}>
                  No employees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 0 && (
        <div className="pagination">
          <button
            className="pagination-arrow"
            onClick={previousPage}
            disabled={currentPage === 0}
          >
            &lt;
          </button>

          <span className="current-page">
            {currentPage + 1}
          </span>

          <button
            className="pagination-arrow"
            onClick={nextPage}
            disabled={currentPage >= totalPages - 1}
          >
            &gt;
          </button>
        </div>
      )}
    </div>
  );
}
