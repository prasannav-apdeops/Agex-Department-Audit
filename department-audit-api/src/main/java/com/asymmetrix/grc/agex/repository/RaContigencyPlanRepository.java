package com.asymmetrix.grc.agex.repository;

import com.asymmetrix.grc.agex.entity.RaContigencyPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RaContigencyPlanRepository extends JpaRepository<RaContigencyPlan, Integer> {
    Optional<RaContigencyPlan> findByRaRiskDetailsSNo(Integer raRiskDetailsSNo);
}