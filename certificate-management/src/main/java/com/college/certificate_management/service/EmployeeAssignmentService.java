
package com.college.certificate_management.service;

import com.college.certificate_management.entity.Employee;
import com.college.certificate_management.entity.Student;
import com.college.certificate_management.repository.EmployeeRepository;
import com.college.certificate_management.repository.EmployeeLeaveRepository;
import com.college.certificate_management.repository.StudentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Service
public class EmployeeAssignmentService {

    private final EmployeeRepository employeeRepository;
    private final EmployeeLeaveRepository employeeLeaveRepository;
    private final StudentRepository studentRepository;

    public EmployeeAssignmentService(
            EmployeeRepository employeeRepository,
            EmployeeLeaveRepository employeeLeaveRepository,
            StudentRepository studentRepository) {

        this.employeeRepository = employeeRepository;
        this.employeeLeaveRepository = employeeLeaveRepository;
        this.studentRepository = studentRepository;
    }

    @Transactional
    public void assignEmployee(Student student) {

        Employee employee = findAvailableEmployee(null);

        if (employee == null) {
            throw new IllegalStateException(
                    "No available employee found."
            );
        }

        updateAssignment(student, employee);
    }

    @Transactional
    public boolean reassignEmployee(
            Student student, Long oldEmployeeId) {

        Employee employee = findAvailableEmployee(oldEmployeeId);

        if (employee == null) {
            return false;
        }

        updateAssignment(student, employee);

        return true;
    }

    private Employee findAvailableEmployee(Long excludedEmployeeId) {

        List<Employee> employees = employeeRepository.findByActiveTrue();

        LocalDate today = LocalDate.now();

        return employees.stream()
                .filter(employee ->
                        excludedEmployeeId == null ||
                                !employee.getId().equals(excludedEmployeeId)
                )
                .filter(employee ->
                        !employeeLeaveRepository
                                .existsByEmployeeIdAndStatusAndFromDateLessThanEqualAndToDateGreaterThanEqual(
                                        employee.getId(),
                                        "APPROVED",
                                        today,
                                        today
                                )
                )
                .min(Comparator.comparingLong(employee ->
                        studentRepository
                                .countByAssignedEmployeeIdAndStatusNot(
                                        employee.getId(), "READY"
                                )
                ))
                .orElse(null);
    }

    private void updateAssignment(
            Student student, Employee employee) {

        LocalDateTime now = LocalDateTime.now();

        student.setAssignedEmployeeId(employee.getId());
        student.setAssignedAt(now);
        student.setLastActionAt(now);

        studentRepository.save(student);
    }
}
