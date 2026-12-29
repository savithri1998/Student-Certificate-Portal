
package com.college.certificate_management.repository;

import com.college.certificate_management.entity.ApplicationHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ApplicationHistoryRepository
        extends JpaRepository<ApplicationHistory, Long> {

    List<ApplicationHistory> findByStudentIdOrderByChangedAtDesc(
            Long studentId
    );
}
