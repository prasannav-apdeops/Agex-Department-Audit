package com.asymmetrix.grc.agex.repository;

import com.asymmetrix.grc.agex.entity.RaRiskScoreDepartment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RaRiskScoreDepartmentRepository extends JpaRepository<RaRiskScoreDepartment, Integer> {

    List<RaRiskScoreDepartment> findByRiskAssessmentSNo(Integer raSNo);
    List<RaRiskScoreDepartment> findByRiskAssessmentId(String riskAssessmentId);

}
