package com.asymmetrix.grc.agex.repository;

import com.asymmetrix.grc.agex.entity.RaResidualRisk;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RaResidualRiskRepository extends JpaRepository<RaResidualRisk, Integer> {
    Optional<RaResidualRisk> findByRaRiskDetailsSNo(Integer raRiskDetailsSNo);
}