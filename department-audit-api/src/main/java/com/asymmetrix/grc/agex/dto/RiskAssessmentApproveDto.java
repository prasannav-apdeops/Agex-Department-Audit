package com.asymmetrix.grc.agex.dto;

import lombok.Data;

@Data
public class RiskAssessmentApproveDto {
    private String approveReason;
    private String approvedById;
    private String approvedByName;
}
