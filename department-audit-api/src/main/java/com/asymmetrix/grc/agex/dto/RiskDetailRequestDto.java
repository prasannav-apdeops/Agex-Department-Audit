package com.asymmetrix.grc.agex.dto;

import lombok.Data;

@Data
public class RiskDetailRequestDto {
    private Integer raSNo;
    private String riskAssessmentId;
    private String riskId; // new field (optional for requests)
    private Integer mainScopeId;
    private String mainScopeName;
    private Integer subScopeId;
    private String subScopeName;
    private String riskName;
    private String riskDescription;
    private String riskCategory;
    private String riskOwnerId;
    private String riskOwnerName;
    private String status;
    private Boolean isActive; // new flag
    private String createdBy; // for POST
    private String updatedBy; // for PUT
}