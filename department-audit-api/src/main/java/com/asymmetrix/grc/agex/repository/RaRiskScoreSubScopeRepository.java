package com.asymmetrix.grc.agex.repository;

import com.asymmetrix.grc.agex.entity.RaRiskScoreSubScope;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RaRiskScoreSubScopeRepository extends JpaRepository<RaRiskScoreSubScope, Integer> {

    List<RaRiskScoreSubScope> findByRiskAssessmentSNo(Integer raSNo);
    List<RaRiskScoreSubScope> findByRiskAssessmentId(String riskAssessmentId);

}
