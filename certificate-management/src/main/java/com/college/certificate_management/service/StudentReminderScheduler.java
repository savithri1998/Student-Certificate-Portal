
package com.college.certificate_management.service;

import com.college.certificate_management.entity.Student;
import com.college.certificate_management.entity.Notification;
import com.college.certificate_management.repository.StudentRepository;
import com.college.certificate_management.repository.NotificationRepository;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class StudentReminderScheduler {

    private final StudentRepository studentRepository;
    private final EmployeeAssignmentService employeeAssignmentService;
    private final NotificationRepository notificationRepository;

    public StudentReminderScheduler(
            StudentRepository studentRepository,
            EmployeeAssignmentService employeeAssignmentService,
            NotificationRepository notificationRepository) {

        this.studentRepository = studentRepository;
        this.employeeAssignmentService = employeeAssignmentService;
        this.notificationRepository = notificationRepository;
    }

    // Check every 5 minutes
    @Scheduled(fixedDelay = 300000)
    @Transactional
    public void checkPendingApplications() {

        LocalDateTime twoDaysAgo =
                LocalDateTime.now().minusDays(2);

        List<Student> pendingStudents =
                studentRepository
                        .findByAssignedAtBeforeAndStatusNotAndAssignedEmployeeIdIsNotNull(
                                twoDaysAgo, "READY"
                        );

        for (Student student : pendingStudents) {

            Long oldEmployeeId = student.getAssignedEmployeeId();

            boolean reassigned =
                    employeeAssignmentService.reassignEmployee(
                            student, oldEmployeeId
                    );

            if (reassigned) {

                notificationRepository.save(
                        new Notification(
                                student.getId(),
                                "Your application has been reassigned "
                                        + "to another employee because it was "
                                        + "pending for more than 2 days."
                        )
                );
            }
        }
    }
}
