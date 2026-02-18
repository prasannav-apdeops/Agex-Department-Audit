package com.asymmetrix.grc.agex.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class RiskAssessmentHistoryResponseDto {
    private Integer historySNo;
    private Integer riskAssessmentSNo;
    private Integer versionNo;
    private String riskAssessmentId;
    private String financialYear;
    private String financialPeriod;
    private Integer departmentId;
    private String departmentName;
    private String approverId;
    private String approverName;
    private String status;
    private String acceptedById;
    private String acceptedReason;
    private String riskAssementRejectedById;
    private String rejectedReason;

    private String approvedById;
    private String approvedReason;
    private LocalDateTime approvedAt;

    private LocalDateTime acceptedAt;
    private LocalDateTime rejectAt;

    private String declinedById;
    private String declinedReason;
    private LocalDateTime declinedAt;

    private Boolean isActive;

    private String createdBy;
    private LocalDateTime createdDate;
    private String updatedBy;
    private LocalDateTime updatedDate;
    private String historyCreatedBy;
    private LocalDateTime historyCreatedDate;
}