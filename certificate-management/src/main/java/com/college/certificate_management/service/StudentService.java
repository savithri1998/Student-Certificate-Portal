
package com.college.certificate_management.service;

import com.college.certificate_management.entity.Student;
import com.college.certificate_management.entity.ApplicationHistory;
import com.college.certificate_management.entity.Notification;

import com.college.certificate_management.repository.StudentRepository;
import com.college.certificate_management.repository.ApplicationHistoryRepository;
import com.college.certificate_management.repository.NotificationRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final ApplicationHistoryRepository historyRepository;
    private final NotificationRepository notificationRepository;
    private final EmployeeAssignmentService employeeAssignmentService;

    public StudentService(
            StudentRepository studentRepository,
            ApplicationHistoryRepository historyRepository,
            NotificationRepository notificationRepository,
            EmployeeAssignmentService employeeAssignmentService) {

        this.studentRepository = studentRepository;
        this.historyRepository = historyRepository;
        this.notificationRepository = notificationRepository;
        this.employeeAssignmentService = employeeAssignmentService;
    }

    // Add Student
    @Transactional
    public Student saveStudent(Student student) {

        if (studentRepository.findByRollNumber(student.getRollNumber()).isPresent()) {
            throw new RuntimeException("Roll number already exists");
        }

        student.setStatus("RECEIVED");

        LocalDateTime now = LocalDateTime.now();
        student.setLastActionAt(now);

        Student savedStudent = studentRepository.save(student);

        // Automatically assign employee
        employeeAssignmentService.assignEmployee(savedStudent);

        // Save application history
        historyRepository.save(
                new ApplicationHistory(
                        savedStudent.getId(),
                        null,
                        "RECEIVED"
                )
        );

        // Save notification
        notificationRepository.save(
                new Notification(
                        savedStudent.getId(),
                        "Your certificate application has been received successfully."
                )
        );

        return savedStudent;
    }

    // Get All Students
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    // Get Student By ID
    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Student not found"));
    }

    // Update Application Status
    @Transactional
    public Student updateStatus(Long id, String status) {

        Student student = studentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Student not found"));

        if (status == null) {
            throw new IllegalArgumentException("Status cannot be empty");
        }

        String normalizedStatus = status.trim().toUpperCase();

        if (!List.of("RECEIVED", "CHECKED", "SIGNED", "READY")
                .contains(normalizedStatus)) {
            throw new IllegalArgumentException("Invalid application status");
        }

        String oldStatus = student.getStatus();

        student.setStatus(normalizedStatus);
        student.setLastActionAt(LocalDateTime.now());

        Student updatedStudent = studentRepository.save(student);

        // Save history
        historyRepository.save(
                new ApplicationHistory(
                        student.getId(),
                        oldStatus,
                        normalizedStatus
                )
        );

        // Save notification
        notificationRepository.save(
                new Notification(
                        student.getId(),
                        "Your application status is now " + normalizedStatus
                )
        );

        return updatedStudent;
    }

    // Track Application
    public Student trackApplication(String rollNumber) {

        return studentRepository.findByRollNumber(rollNumber)
                .orElseThrow(() ->
                        new RuntimeException("Application not found"));
    }

    // Get Application History
    public List<ApplicationHistory> getApplicationHistory(Long studentId) {

        return historyRepository
                .findByStudentIdOrderByChangedAtDesc(studentId);
    }

    // Get Students with Pagination
    public Page<Student> getStudentsWithPagination(int page, int size) {

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.ASC, "id")
        );

        return studentRepository.findAll(pageable);
    }


}
