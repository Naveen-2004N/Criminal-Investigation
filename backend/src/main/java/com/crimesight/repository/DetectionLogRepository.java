package com.crimesight.repository;

import com.crimesight.entity.DetectionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DetectionLogRepository extends JpaRepository<DetectionLog, Long> {
    List<DetectionLog> findTop20ByOrderByDetectedAtDesc();

    @Modifying(flushAutomatically = true)
    @Query(value = "UPDATE detection_logs SET criminal_id = NULL WHERE criminal_id = :criminalId", nativeQuery = true)
    void detachCriminal(@Param("criminalId") Long criminalId);
}
