package com.asymmetrix.grc.agex.repository;

import com.asymmetrix.grc.agex.entity.RaRiskDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RaRiskDetailsRepository extends JpaRepository<RaRiskDetails, Integer> {
    List<RaRiskDetails> findByRaSNo(Integer raSNo);
    Optional<RaRiskDetails> findByRaSNoAndRiskNameIgnoreCase(Integer raSNo, String riskName);
}