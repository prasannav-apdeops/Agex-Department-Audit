package com.asymmetrix.grc.agex.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class RaContigencyPlanResponseDto {
    private Integer sNo;
    private Integer raRiskDetailsSNo;
    private Integer raSNo;
    private String riskAssessmentId;
    private String contigencyPlan;
    private String riskOwnerId;
    private String riskOwnerName;
    private LocalDate dueDate;
    private String remarks;
    private String createdBy;
    private LocalDateTime createdDate;
    private String updatedBy;
    private LocalDateTime updatedDate;
}
