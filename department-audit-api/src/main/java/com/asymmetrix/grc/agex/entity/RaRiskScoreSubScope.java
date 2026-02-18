package com.asymmetrix.grc.agex.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

import javax.persistence.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "ra_risk_score_sub_scope")
public class RaRiskScoreSubScope {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "S_NO")
    private Integer sNo;

    @Column(name = "risk_assessment_s_no")
    private Integer riskAssessmentSNo;

    @Column(name = "risk_assessment_id", length = 255)
    private String riskAssessmentId;

    @Column(name = "department_name", length = 150)
    private String departmentName;

    @Column(name = "deparment_id")
    private Integer deparmentId;

    @Column(name = "main_scope_id")
    private Integer mainScopeId;

    @Column(name = "main_scope_name", length = 255)
    private String mainScopeName;

    @Column(name = "sub_scope_id")
    private Integer subScopeId;

    @Column(name = "sub_scope_name", length = 255)
    private String subScopeName;

    @Column(name = "risk_rating_high_cnt")
    private Integer riskRatingHighCnt;

    @Column(name = "risk_rating_medium_high_cnt")
    private Integer riskRatingMediumHighCnt;

    @Column(name = "risk_rating_medium_cnt")
    private Integer riskRatingMediumCnt;

    @Column(name = "risk_rating_low_cnt")
    private Integer riskRatingLowCnt;
    

}
