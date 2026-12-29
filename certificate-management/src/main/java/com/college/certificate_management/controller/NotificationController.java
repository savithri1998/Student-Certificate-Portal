
package com.college.certificate_management.controller;

import com.college.certificate_management.entity.Notification;
import com.college.certificate_management.service.NotificationService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:5173")
public class NotificationController {

    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @GetMapping
    public List<Notification> getAllNotifications() {
        return service.getAllNotifications();
    }

    @GetMapping("/student/{studentId}")
    public List<Notification> getStudentNotifications(
            @PathVariable Long studentId) {
        return service.getStudentNotifications(studentId);
    }
}
