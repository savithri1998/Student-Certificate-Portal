
package com.college.certificate_management.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "employees")
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String employeeName;
    private String email;
    private String department;
    private boolean active = true;

    public Employee() {}

    public Long getId() { return id; }

    public String getEmployeeName() { return employeeName; }
    public void setEmployeeName(String employeeName) {
        this.employeeName = employeeName;
    }

    public String getEmail() { return email; }
    public void setEmail(String email) {
        this.email = email;
    }

    public String getDepartment() { return department; }
    public void setDepartment(String department) {
        this.department = department;
    }

    public boolean isActive() { return active; }
    public void setActive(boolean active) {
        this.active = active;
    }
}
