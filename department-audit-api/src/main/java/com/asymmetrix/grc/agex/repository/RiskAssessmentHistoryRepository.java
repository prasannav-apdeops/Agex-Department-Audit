package com.asymmetrix.grc.agex.repository;

import com.asymmetrix.grc.agex.entity.RiskAssessmentHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RiskAssessmentHistoryRepository extends JpaRepository<RiskAssessmentHistory, Integer> {
    List<RiskAssessmentHistory> findByRiskAssessmentSNoOrderByVersionNoDesc(Integer riskAssessmentSNo);
}
