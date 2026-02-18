package com.asymmetrix.grc.agex.dto;

import lombok.Data;

import java.util.List;

@Data
public class ScoreCardUpdateDto {
    private List<RiskScoreMainScopeDto> mainScopes;
    private RiskScoreDepartmentDto department;
}
