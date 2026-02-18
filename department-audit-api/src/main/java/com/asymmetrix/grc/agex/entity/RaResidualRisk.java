package com.asymmetrix.grc.agex.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "ra_residual_risk")
public class RaResidualRisk {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "S_NO")
    private Integer sNo;

    @Column(name = "ra_risk_details_s_no", nullable = false)
    private Integer raRiskDetailsSNo;

    @Column(name = "ra_s_no", nullable = false)
    private Integer raSNo;

    // changed to String to store risk code
    @Column(name = "risk_assessment_id", nullable = false, length = 255)
    private String riskAssessmentId;

    @Column(name = "key_control_level", length = 10, nullable = false)
    private String keyControlLevel;

    @Column(name = "key_control_score", nullable = false)
    private Integer keyControlScore;

    @Column(name = "residual_risk_rating", length = 50, nullable = false)
    private String residualRiskRating;

    @Column(name = "residual_risk_score", nullable = false)
    private Integer residualRiskScore;

    @Column(name = "key_controls", columnDefinition = "TEXT")
    private String keyControls; // newly added to store key controls (JSON/text)

    @Column(name = "remarks", columnDefinition = "TEXT")
    private String remarks;

    // audit fields
    @Column(name = "created_by", length = 255)
    private String createdBy;

    @Column(name = "created_date")
    private LocalDateTime createdDate;

    @Column(name = "updated_by", length = 255)
    private String updatedBy;

    @Column(name = "updated_date")
    private LocalDateTime updatedDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ra_risk_details_s_no", insertable = false, updatable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private RaRiskDetails raRiskDetails;
}