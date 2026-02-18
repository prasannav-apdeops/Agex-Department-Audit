package com.asymmetrix.grc.agex.repository;

import com.asymmetrix.grc.agex.entity.RaInherentRisk;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RaInherentRiskRepository extends JpaRepository<RaInherentRisk, Integer> {
    Optional<RaInherentRisk> findByRaRiskDetailsSNo(Integer raRiskDetailsSNo);
}