package com.asymmetrix.grc.agex.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

import javax.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "ra_contigency_plan")
public class RaContigencyPlan {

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

    @Column(name = "contigency_plan", columnDefinition = "TEXT", nullable = false)
    private String contigencyPlan;

    @Column(name = "risk_owner_id", length = 255)
    private String riskOwnerId;

    @Column(name = "risk_owner_name", length = 255)
    private String riskOwnerName;

    @Column(name = "due_date")
    private LocalDate dueDate;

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