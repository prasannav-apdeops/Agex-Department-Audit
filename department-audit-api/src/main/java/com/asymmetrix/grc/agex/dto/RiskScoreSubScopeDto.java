package com.asymmetrix.grc.agex.dto;

import lombok.Data;

@Data
public class RiskScoreSubScopeDto {
    private Integer sNo;
    private Integer riskAssessmentSNo;
    private String riskAssessmentId;
    private String departmentName;
    private Integer deparmentId;
    private Integer mainScopeId;
    private String mainScopeName;
    private String mainScoreRating;
    private Integer subScopeId;
    private String subScopeName;
    private Integer riskRatingHighCnt;
    private Integer riskRatingMediumHighCnt;
    private Integer riskRatingMediumCnt;
    private Integer riskRatingLowCnt;
}
