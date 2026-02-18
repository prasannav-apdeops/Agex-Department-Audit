package com.asymmetrix.grc.agex.dto;

import lombok.Data;

@Data
public class RiskScoreMainScopeDto {
    private Integer sNo;
    private Integer riskAssessmentSNo;
    private String riskAssessmentId;
    private String departmentName;
    private Integer deparmentId;
    private Integer mainScopeId;
    private String mainScopeName;
    private String riskRating;
    private Integer riskRatingVal;
    private Integer isOverride;
    private String remarksOverride;
}
