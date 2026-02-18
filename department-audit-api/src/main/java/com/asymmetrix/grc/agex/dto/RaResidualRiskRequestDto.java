package com.asymmetrix.grc.agex.dto;

import lombok.Data;

@Data
public class RaResidualRiskRequestDto {
    private Integer raRiskDetailsSNo;
    private Integer raSNo;
    private String riskAssessmentId;
    private String keyControlLevel;
    private Integer keyControlScore;
    private String residualRiskRating;
    private Integer residualRiskScore;
    private String keyControls; // newly added - JSON/text of key controls
    private String remarks;
    private String createdBy; // for create
    private String updatedBy; // for update
}