
package com.college.certificate_management.repository;

import com.college.certificate_management.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EmployeeRepository
        extends JpaRepository<Employee, Long> {

    List<Employee> findByActiveTrue();
}
