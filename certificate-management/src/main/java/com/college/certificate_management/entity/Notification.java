
package com.college.certificate_management.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long studentId;
    private String message;
    private boolean readStatus = false;
    private LocalDateTime createdAt = LocalDateTime.now();

    public Notification() {}

    public Notification(Long studentId, String message) {
        this.studentId = studentId;
        this.message = message;
    }

    public Long getId() { return id; }
    public Long getStudentId() { return studentId; }
    public String getMessage() { return message; }
    public boolean isReadStatus() { return readStatus; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setReadStatus(boolean readStatus) {
        this.readStatus = readStatus;
    }
}
