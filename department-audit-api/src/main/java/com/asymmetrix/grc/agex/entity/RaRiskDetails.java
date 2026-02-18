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
@Table(name = "ra_risk_details")
public class RaRiskDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "S_NO")
    private Integer sNo;

    @Column(name = "ra_s_no", nullable = false)
    private Integer raSNo;

    // changed to String to store risk code
    @Column(name = "risk_assessment_id", nullable = false, length = 255)
    private String riskAssessmentId;

    @Column(name = "risk_id", length = 255)
    private String riskId; // new generated risk identifier

    @Column(name = "main_scope_id")
    private Integer mainScopeId;

    @Column(name = "main_scope_name", length = 255)
    private String mainScopeName;

    @Column(name = "sub_scope_id")
    private Integer subScopeId;

    @Column(name = "sub_scope_name", length = 255)
    private String subScopeName;

    @Column(name = "risk_name", length = 255, nullable = false)
    private String riskName;

    @Column(name = "risk_description", columnDefinition = "TEXT")
    private String riskDescription;

    @Column(name = "risk_category", length = 100)
    private String riskCategory;

    @Column(name = "risk_owner_id", length = 255)
    private String riskOwnerId;

    @Column(name = "risk_owner_name", length = 255)
    private String riskOwnerName;

    @Column(name = "status", length = 50, nullable = false)
    private String status;

    // new isActive flag (DB column type: bit)
    @Column(name = "is_active", nullable = false)
    private Boolean isActive;

    @Column(name = "created_by", length = 255, nullable = false)
    private String createdBy;

    @Column(name = "created_date", nullable = false)
    private LocalDateTime createdDate;

    @Column(name = "updated_by", length = 255)
    private String updatedBy;

    @Column(name = "updated_date")
    private LocalDateTime updatedDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ra_s_no", insertable = false, updatable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private RiskAssessment riskAssessment;

    @OneToMany(mappedBy = "raRiskDetails", cascade = CascadeType.ALL, orphanRemoval = true)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<RaInherentRisk> inherentRisks = new ArrayList<>();

    @OneToMany(mappedBy = "raRiskDetails", cascade = CascadeType.ALL, orphanRemoval = true)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<RaResidualRisk> residualRisks = new ArrayList<>();

    @OneToMany(mappedBy = "raRiskDetails", cascade = CascadeType.ALL, orphanRemoval = true)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<RaContigencyPlan> contigencyPlans = new ArrayList<>();
}