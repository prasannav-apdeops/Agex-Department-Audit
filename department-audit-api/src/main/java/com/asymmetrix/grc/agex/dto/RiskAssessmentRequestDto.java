package com.asymmetrix.grc.agex.dto;

import lombok.Data;

@Data
public class RiskAssessmentRequestDto {
    private String financialYear;
    private String financialPeriod;
    private Integer departmentId;
    private String departmentName;
    private String approverId;
    private String approverName;
    private String status;
    private String createdBy;
    private Boolean isActive;
}