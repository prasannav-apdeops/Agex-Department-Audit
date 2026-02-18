package com.asymmetrix.grc.agex.dto;

import lombok.Data;

@Data
public class RiskAssessmentAcceptDto {
    private String acceptReason;
    private String acceptedById;
    private String acceptedByName;
}
