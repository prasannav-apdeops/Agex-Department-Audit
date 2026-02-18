package com.asymmetrix.grc.agex.dto;

import lombok.Data;

@Data
public class RiskAssessmentDeclineDto {
    private String declineReason;
    private String declinedById;
    private String declinedByName;
}
