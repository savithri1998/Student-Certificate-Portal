
package com.college.certificate_management.service;

import com.college.certificate_management.entity.Notification;
import com.college.certificate_management.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository repository;

    public NotificationService(NotificationRepository repository) {
        this.repository = repository;
    }

    public List<Notification> getAllNotifications() {
        return repository.findAll();
    }

    public List<Notification> getStudentNotifications(Long studentId) {
        return repository.findByStudentIdOrderByCreatedAtDesc(studentId);
    }
}
