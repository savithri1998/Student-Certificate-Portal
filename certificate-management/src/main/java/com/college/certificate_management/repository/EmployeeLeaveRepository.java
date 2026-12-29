package com.college.certificate_management.repository;

import com.college.certificate_management.entity.EmployeeLeave;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;

@Repository
public interface EmployeeLeaveRepository
        extends JpaRepository<EmployeeLeave, Long> {

    boolean existsByEmployeeIdAndStatusAndFromDateLessThanEqualAndToDateGreaterThanEqual(
            Long employeeId,
            String status,
            LocalDate date1,
            LocalDate date2
    );
}