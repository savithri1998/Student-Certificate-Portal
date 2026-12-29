
package com.college.certificate_management.controller;

import com.college.certificate_management.entity.Employee;
import com.college.certificate_management.entity.EmployeeLeave;
import com.college.certificate_management.repository.EmployeeRepository;
import com.college.certificate_management.repository.EmployeeLeaveRepository;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/employees")
@CrossOrigin(origins = "http://localhost:5173")
public class EmployeeController {

    private final EmployeeRepository employeeRepository;
    private final EmployeeLeaveRepository employeeLeaveRepository;

    public EmployeeController(
            EmployeeRepository employeeRepository,
            EmployeeLeaveRepository employeeLeaveRepository) {

        this.employeeRepository = employeeRepository;
        this.employeeLeaveRepository = employeeLeaveRepository;
    }

    // Add employee
    @PostMapping
    public Employee addEmployee(@RequestBody Employee employee) {
        return employeeRepository.save(employee);
    }

    // Get all employees
    @GetMapping
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    // Get employees with backend pagination
    @GetMapping("/page")
    public Page<Employee> getEmployeesWithPagination(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        if (page < 0 || size < 1) {
            throw new IllegalArgumentException(
                    "Page must be >= 0 and size must be >= 1"
            );
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.ASC, "id")
        );

        return employeeRepository.findAll(pageable);
    }

    // Apply employee leave
    @PostMapping("/leave")
    public ResponseEntity<?> applyLeave(
            @RequestBody EmployeeLeave leave) {

        if (leave.getFromDate() == null ||
                leave.getToDate() == null) {

            return ResponseEntity.badRequest()
                    .body("Leave dates are required.");
        }

        if (leave.getFromDate().isAfter(leave.getToDate())) {
            return ResponseEntity.badRequest()
                    .body("From date cannot be after To date.");
        }

        if (!employeeRepository.existsById(leave.getEmployeeId())) {
            return ResponseEntity.badRequest()
                    .body("Employee not found.");
        }

        leave.setStatus("PENDING");

        return ResponseEntity.ok(
                employeeLeaveRepository.save(leave)
        );
    }

    // Get all leave applications
    @GetMapping("/leave")
    public List<EmployeeLeave> getAllLeaves() {
        return employeeLeaveRepository.findAll();
    }

    // Approve or reject leave
    @PutMapping("/leave/{id}/status")
    public ResponseEntity<?> updateLeaveStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        EmployeeLeave leave = employeeLeaveRepository
                .findById(id)
                .orElse(null);

        if (leave == null) {
            return ResponseEntity.notFound().build();
        }

        String status = request.get("status");

        if (status == null) {
            return ResponseEntity.badRequest()
                    .body("Status is required.");
        }

        status = status.toUpperCase();

        if (!status.equals("APPROVED") &&
                !status.equals("REJECTED") &&
                !status.equals("PENDING")) {

            return ResponseEntity.badRequest()
                    .body("Invalid leave status.");
        }

        leave.setStatus(status);

        return ResponseEntity.ok(
                employeeLeaveRepository.save(leave)
        );
    }
}
