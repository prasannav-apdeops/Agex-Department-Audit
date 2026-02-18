import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JsonTranslateModule } from '../common/json-translate/json-translate.module';
import { AppRoutingModule } from '../app-routing.module';
import { IntlModule } from '@progress/kendo-angular-intl';
import { EwsCommonModule } from '../ews-common/ews-common.module';
import { MasterAuditPlanComponent } from './master-audit-plan/master-audit-plan.component';
import { CreateMasterAuditPlanComponent } from './create-master-audit-plan/create-master-audit-plan.component';
import { MapCreatedAuditPlanComponent } from './map-created-audit-plan/map-created-audit-plan.component';
import { ApRiskSummaryComponent } from './map-created-audit-plan/ap-risk-summary/ap-risk-summary.component';
import { ApRiskScoreCardComponent } from './map-created-audit-plan/ap-risk-score-card/ap-risk-score-card.component';
import { MasterApFYMapComponent } from './map-created-audit-plan/master-ap-fy-map/master-ap-fy-map.component';
import { AnnualApWithMandaysComponent } from './map-created-audit-plan/annual-ap-with-mandays/annual-ap-with-mandays.component';
import { ManDaysAnalysisComponent } from './map-created-audit-plan/man-days-analysis/man-days-analysis.component';
import { ManDayPanelComponent } from './map-created-audit-plan/man-days-analysis/man-day-panel/man-day-panel.component';
import { BudgetPanelComponent } from './map-created-audit-plan/man-days-analysis/budget-panel/budget-panel.component';
import { StageWiseBreakupComponent } from './map-created-audit-plan/man-days-analysis/man-day-panel/stage-wise-breakup/stage-wise-breakup.component';
import { ManDaysInHouseComponent } from './map-created-audit-plan/man-days-analysis/man-day-panel/man-days-in-house/man-days-in-house.component';
import { ResourceWiseBreakupComponent } from './map-created-audit-plan/man-days-analysis/man-day-panel/resource-wise-breakup/resource-wise-breakup.component';
import { CreateIndividualApComponent } from './create-individual-ap/create-individual-ap.component';
import { IndividualApGridComponent } from './individual-ap-grid/individual-ap-grid.component';
import { DetailedAuditScopeComponent } from './map-created-audit-plan/detailed-audit-scope/detailed-audit-scope.component';
import { AddDetailsComponent } from './map-created-audit-plan/detailed-audit-scope/add-details/add-details.component';
import { ViewEditDetailsComponent } from './map-created-audit-plan/detailed-audit-scope/view-edit-details/view-edit-details.component';
import { AuditTeamHistoryComponent } from './create-individual-ap/audit-team-history/audit-team-history.component';
import { MilestoneHistoryComponent } from './create-individual-ap/milestone-history/milestone-history.component';
import { AuditExecuteComponent } from './audit-execute/audit-execute/audit-execute.component';
import { ControlAssessmentComponent } from './audit-execute/audit-management-basic/control-assessment/control-assessment.component';
import { ApprovalRejectCommonComponent } from './audit-execute/audit-management-basic/approval-reject-common/approval-reject-common.component';
import { InherentRiskAssessmentComponent } from './audit-execute/audit-management-basic/inherent-risk-assessment/inherent-risk-assessment.component';
import { RcmBasicComponent } from './audit-execute/audit-management-basic/rcm-basic/rcm-basic.component';
import { AuditPgmComponent } from './audit-execute/audit-management-basic/audit-pgm/audit-pgm.component';
import { WorkpaperSectionComponent } from './audit-execute/audit-management-basic/workpaper-section/workpaper-section.component';
import { ResidualRiskRatingComponent } from './audit-execute/audit-management-basic/residual-risk-rating/residual-risk-rating.component';
import { AuditEngagementComponent } from './audit-engagement/audit-engagement.component';
import { AuditEngagementPlanningMemorandumComponent } from './audit-engagement/audit-engagement-planning-memorandum/audit-engagement-planning-memorandum.component';
import { AuditEngagementPlanningKickoffComponent } from './audit-engagement/audit-engagement-planning-kickoff/audit-engagement-planning-kickoff.component';
import { AuditEngagementPlanningLorComponent } from './audit-engagement/audit-engagement-planning-lor/audit-engagement-planning-lor.component';
import { AuditEngagementPlanningPouComponent } from './audit-engagement/audit-engagement-planning-pou/audit-engagement-planning-pou.component';
import { RikDetailsAddComponent } from './audit-execute/audit-management-basic/rik-details-add/rik-details-add.component';
import { RiskBasicGridDetailsComponent } from './audit-execute/audit-management-basic/risk-basic-grid-details/risk-basic-grid-details.component';
import { ObservationEntryComponent } from './audit-execute/audit-management-basic/observation-entry/observation-entry.component';
import { AuditHistoryComponent } from './audit-execute/audit-management-basic/audit-history/audit-history.component';



@NgModule({
  declarations: [
    MasterAuditPlanComponent,
    CreateMasterAuditPlanComponent,
    MapCreatedAuditPlanComponent,
    ApRiskSummaryComponent,
    ApRiskScoreCardComponent,
    MasterApFYMapComponent,
    AnnualApWithMandaysComponent,
    ManDaysAnalysisComponent,
    ManDayPanelComponent,
    BudgetPanelComponent,
    StageWiseBreakupComponent,
    ManDaysInHouseComponent,
    ResourceWiseBreakupComponent,
    CreateIndividualApComponent,
    IndividualApGridComponent,
    DetailedAuditScopeComponent,
    AddDetailsComponent,
    ViewEditDetailsComponent,
    AuditTeamHistoryComponent,
    MilestoneHistoryComponent,
    AuditExecuteComponent,

    AuditEngagementComponent,
    AuditEngagementPlanningMemorandumComponent,
    AuditEngagementPlanningKickoffComponent,
    AuditEngagementPlanningLorComponent,
    AuditEngagementPlanningPouComponent,

    RcmBasicComponent,
        InherentRiskAssessmentComponent,
        ApprovalRejectCommonComponent,
        ControlAssessmentComponent,
        AuditPgmComponent,
        WorkpaperSectionComponent,
        ResidualRiskRatingComponent,
        RikDetailsAddComponent,
        RiskBasicGridDetailsComponent,
        ObservationEntryComponent,
        AuditHistoryComponent,
  ],
  imports: [
    CommonModule,
        EwsCommonModule,
        IntlModule, 
        AppRoutingModule,
        JsonTranslateModule
  ]
})
export class AuditManagementModule { }
