
package com.college.certificate_management.controller;

import com.college.certificate_management.entity.*;
import com.college.certificate_management.service.StudentService;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "http://localhost:5173")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @PostMapping
    public Student addStudent(@RequestBody Student student) {
        return studentService.saveStudent(student);
    }

    // Get All Students (Existing API)
    @GetMapping
    public List<Student> getAllStudents() {
        return studentService.getAllStudents();
    }

    // Get Students with Backend Pagination
    @GetMapping("/page")
    public Page<Student> getStudentsWithPagination(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        return studentService.getStudentsWithPagination(page, size);
    }

    @GetMapping("/{id}")
    public Student getStudentById(@PathVariable Long id) {
        return studentService.getStudentById(id);
    }

    @PutMapping("/{id}/status")
    public Student updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        return studentService.updateStatus(

                id, request.get("status")
        );
    }

    @GetMapping("/track/{rollNumber}")
    public Student trackApplication(
            @PathVariable String rollNumber) {
        return studentService.trackApplication(rollNumber);
    }

    @GetMapping("/{id}/history")
    public List<ApplicationHistory> getHistory(
            @PathVariable Long id) {
        return studentService.getApplicationHistory(id);
    }
}
