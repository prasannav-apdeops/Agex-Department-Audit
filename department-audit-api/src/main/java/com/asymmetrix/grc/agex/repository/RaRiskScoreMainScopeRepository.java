package com.asymmetrix.grc.agex.repository;

import com.asymmetrix.grc.agex.entity.RaRiskScoreMainScope;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RaRiskScoreMainScopeRepository extends JpaRepository<RaRiskScoreMainScope, Integer> {

    List<RaRiskScoreMainScope> findByRiskAssessmentSNo(Integer raSNo);
    List<RaRiskScoreMainScope> findByRiskAssessmentId(String riskAssessmentId);

    Optional<RaRiskScoreMainScope> findByRiskAssessmentSNoAndMainScopeId(Integer raSNo, Integer mainScopeId);
}