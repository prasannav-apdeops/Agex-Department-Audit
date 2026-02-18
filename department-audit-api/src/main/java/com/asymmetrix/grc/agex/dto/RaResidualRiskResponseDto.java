package com.asymmetrix.grc.agex.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class RaResidualRiskResponseDto {
    private Integer sNo;
    private Integer raRiskDetailsSNo;
    private Integer raSNo;
    private String riskAssessmentId;
    private String keyControlLevel;
    private Integer keyControlScore;
    private String residualRiskRating;
    private Integer residualRiskScore;
    private String keyControls; // newly added
    private String remarks;
    private String createdBy;
    private LocalDateTime createdDate;
    private String updatedBy;
    private LocalDateTime updatedDate;
}