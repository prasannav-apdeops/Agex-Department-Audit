package com.asymmetrix.grc.agex.dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class RaContigencyPlanRequestDto {
    private Integer raRiskDetailsSNo;
    private Integer raSNo;
    private String riskAssessmentId;
    private String contigencyPlan;
    private String riskOwnerId;
    private String riskOwnerName;
    private LocalDate dueDate;
    private String remarks;
    private String createdBy; // for insert
    private String updatedBy; // for update
}
