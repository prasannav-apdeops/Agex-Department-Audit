package com.asymmetrix.grc.agex.repository;

import com.asymmetrix.grc.agex.entity.RiskAssessment;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RiskAssessmentRepository extends JpaRepository<RiskAssessment, Integer> {

	List<RiskAssessment> findByStatusNot(String status);
	List<RiskAssessment> findByStatusIn(List<String> statuses);
}

