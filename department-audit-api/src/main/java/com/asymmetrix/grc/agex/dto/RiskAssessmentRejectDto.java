package com.asymmetrix.grc.agex.dto;

import lombok.Data;

@Data
public class RiskAssessmentRejectDto {
    private String rejectReason;
    private String rejectedById;
    private String rejectedByName;
}
