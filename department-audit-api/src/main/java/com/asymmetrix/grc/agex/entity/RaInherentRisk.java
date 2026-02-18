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
@Table(name = "ra_inherent_risk")
public class RaInherentRisk {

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

    @Column(name = "impact_score", nullable = false)
    private Integer impactScore;

    @Column(name = "likelihood_score", nullable = false)
    private Integer likelihoodScore;

@Column(name = "inherent_risk_score", nullable = false)
    private Integer inherentRiskScore;

    @Column(name = "inherent_risk_rating", length = 50, nullable = false)
    private String inherentRiskRating;


    // new label columns
    @Column(name = "impact_label", length = 100)
    private String impactLabel;

    // keeping the user's spelling for the label column per request
    @Column(name = "liklihood_label", length = 100)
    private String liklihoodLabel;

    @Column(name = "remarks")
    private String remarks; // newly added remarks column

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