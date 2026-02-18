package com.asymmetrix.grc.agex.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class RiskDetailResponseDto {
    private Integer sNo;
    private Integer raSNo;
    private String riskAssessmentId;
    private String riskId; // new generated risk identifier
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
    private String createdBy;
    private LocalDateTime createdDate;
    private String updatedBy;
    private LocalDateTime updatedDate;

    // related child lists
    private List<InherentRiskResponseDto> inherentRisks;
    private List<RaResidualRiskResponseDto> residualRisks;
    private List<RaContigencyPlanResponseDto> contigencyPlans;
}