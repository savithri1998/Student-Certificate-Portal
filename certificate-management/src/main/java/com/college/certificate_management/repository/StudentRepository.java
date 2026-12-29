
package com.college.certificate_management.repository;

import com.college.certificate_management.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByRollNumber(String rollNumber);

    List<Student> findByAssignedEmployeeId(Long employeeId);

    long countByAssignedEmployeeIdAndStatusNot(
            Long employeeId, String status);

    List<Student> findByAssignedAtBeforeAndStatusNotAndAssignedEmployeeIdIsNotNull(
            LocalDateTime assignedAt, String status);
}
