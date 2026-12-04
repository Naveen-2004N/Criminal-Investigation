package com.crimesight.repository;

import com.crimesight.entity.Criminal;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CriminalRepository extends JpaRepository<Criminal, Long> {

    @Query("""
        SELECT c FROM Criminal c
        WHERE (:search IS NULL OR :search = ''
            OR LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(c.crimesDone) LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(c.identificationMark) LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(c.nationality) LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(c.status) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:status IS NULL OR :status = '' OR LOWER(c.status) = LOWER(:status))
          AND (:riskLevel IS NULL OR :riskLevel = '' OR LOWER(c.riskLevel) = LOWER(:riskLevel))
        ORDER BY c.createdAt DESC
        """)
    List<Criminal> searchCriminals(
            @Param("search") String search,
            @Param("status") String status,
            @Param("riskLevel") String riskLevel,
            Pageable pageable
    );

    @Query("SELECT c FROM Criminal c WHERE c.faceDescriptorsJson IS NOT NULL AND c.faceDescriptorsJson <> '' AND c.faceDescriptorsJson <> '[]'")
    List<Criminal> findAllWithFaceDescriptors();

    Optional<Criminal> findFirstByNameIgnoreCase(String name);

    long countByRiskLevelIgnoreCase(String riskLevel);

    long countByStatusIgnoreCase(String status);
}
