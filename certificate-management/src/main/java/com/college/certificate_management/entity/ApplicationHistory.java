
package com.college.certificate_management.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "application_history")
public class ApplicationHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long studentId;
    private String oldStatus;
    private String newStatus;
    private LocalDateTime changedAt = LocalDateTime.now();

    public ApplicationHistory() {}

    public ApplicationHistory(Long studentId,
                              String oldStatus,
                              String newStatus) {
        this.studentId = studentId;
        this.oldStatus = oldStatus;
        this.newStatus = newStatus;
    }

    public Long getId() { return id; }
    public Long getStudentId() { return studentId; }
    public String getOldStatus() { return oldStatus; }
    public String getNewStatus() { return newStatus; }
    public LocalDateTime getChangedAt() { return changedAt; }
}
