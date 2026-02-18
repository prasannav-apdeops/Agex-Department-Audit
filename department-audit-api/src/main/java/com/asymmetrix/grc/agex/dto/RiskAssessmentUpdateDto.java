package com.asymmetrix.grc.agex.dto;

import lombok.Data;

@Data
public class RiskAssessmentUpdateDto {
    private String financialPeriod;
    private Integer departmentId;
    private String departmentName;
    private String approverId;
    private String approverName;
    private String status;
    private String updatedBy;
}
