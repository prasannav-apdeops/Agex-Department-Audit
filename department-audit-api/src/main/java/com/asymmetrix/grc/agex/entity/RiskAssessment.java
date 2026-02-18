package com.asymmetrix.grc.agex.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

import javax.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "risk_assessment")
public class RiskAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "S_NO")
    private Integer sNo;

    // changed to String to store generated code like AGEX/AUDIT/2026/RA001
    @Column(name = "risk_assessment_id", nullable = false, length = 255)
    private String riskAssessmentId;

    @Column(name = "financial_year", length = 4)
    private String financialYear;

    @Column(name = "financial_period", length = 10)
    private String financialPeriod;

    @Column(name = "department_id", nullable = false)
    private Integer departmentId;

    @Column(name = "department_name", length = 150, nullable = false)
    private String departmentName;

    @Column(name = "approver_id", length = 255)
    private String approverId;

    @Column(name = "approver_name", length = 255)
    private String approverName;

    @Column(name = "status", length = 50, nullable = false)
    private String status;

    @Column(name = "created_by", length = 255, nullable = false)
    private String createdBy;

    @Column(name = "created_date", nullable = false)
    private LocalDateTime createdDate;

    @Column(name = "updated_by", length = 255)
    private String updatedBy;

    @Column(name = "updated_date")
    private LocalDateTime updatedDate;

    // newly added columns from DB ALTER TABLE
    @Column(name = "accepted_by_id", length = 255)
    private String acceptedById;

    @Column(name = "accepted_reason", columnDefinition = "TEXT")
    private String acceptedReason;

    @Column(name = "risk_assement_rejected_by_id", length = 255)
    private String riskAssementRejectedById;

    @Column(name = "rejected_reason", columnDefinition = "TEXT")
    private String rejectedReason;

    // new approval/decline/reject timestamps and actors
    @Column(name = "approved_by_id", length = 255)
    private String approvedById;

    @Column(name = "approved_reason", columnDefinition = "TEXT")
    private String approvedReason;

    @Column(name = "approved_at")
    private LocalDateTime approvedAt;

    @Column(name = "accepted_at")
    private LocalDateTime acceptedAt;

    @Column(name = "reject_at")
    private LocalDateTime rejectAt;

    @Column(name = "declined_by_id", length = 255)
    private String declinedById;

    @Column(name = "declined_reason", columnDefinition = "TEXT")
    private String declinedReason;

    @Column(name = "declined_at")
    private LocalDateTime declinedAt;

    @Column(name = "isActive")
    private Boolean isActive;

    @OneToMany(mappedBy = "riskAssessment", cascade = CascadeType.ALL, orphanRemoval = true)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<RaRiskDetails> raRiskDetails = new ArrayList<>();
}