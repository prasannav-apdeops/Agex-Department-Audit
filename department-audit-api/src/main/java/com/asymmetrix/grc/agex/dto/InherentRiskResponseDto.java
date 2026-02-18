package com.asymmetrix.grc.agex.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class InherentRiskResponseDto {
    private Integer sNo;
    private Integer raRiskDetailsSNo;
    private Integer raSNo;
    private String riskAssessmentId;
    private Integer impactScore;
    private String impactLabel;
    private Integer likelihoodScore;
    private String liklihoodLabel;
    private Integer inherentRiskScore;
    private String inherentRiskRating;
    private String remarks; // newly added
    private String createdBy;
    private LocalDateTime createdDate;
    private String updatedBy;
    private LocalDateTime updatedDate;
}