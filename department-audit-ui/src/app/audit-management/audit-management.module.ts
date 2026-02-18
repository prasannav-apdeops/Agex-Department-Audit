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
import { RikDetailsAddComponent } from './audit-execute/audit-management-basic/rik-details-add/rik-details-add.component';
import { RiskBasicGridDetailsComponent } from './audit-execute/audit-management-basic/risk-basic-grid-details/risk-basic-grid-details.component';
import { ObservationEntryComponent } from './audit-execute/audit-management-basic/observation-entry/observation-entry.component';
import { AuditHistoryComponent } from './audit-execute/audit-management-basic/audit-history/audit-history.component';
import { IapListComponent } from './iap-list/iap-list.component';
import { AuditReportsComponent } from './audit-reports/audit-reports.component';
import { ReportFindingsComponent } from './audit-reports/report-findings/report-findings.component';
import { DraftReportComponent } from './audit-reports/draft-report/draft-report.component';
import { ClosingMeetingComponent } from './audit-reports/closing-meeting/closing-meeting.component';
import { ManagementCommentsComponent } from './audit-reports/management-comments/management-comments.component';
import { FinalReportComponent } from './audit-reports/final-report/final-report.component';
import { AddFindingsComponent } from './audit-reports/report-findings/add-findings/add-findings.component';
import { AddFindingsFormComponent } from './audit-reports/report-findings/add-findings-form/add-findings-form.component';
import { ReportApprovalRejectCommonComponent } from './audit-reports/report-approval-reject-common/report-approval-reject-common.component';
import { ViewAllFindingsWithAddComponent } from './audit-reports/report-findings/view-all-findings-with-add/view-all-findings-with-add.component';
import { AddMgmtCommentsComponent } from './audit-reports/management-comments/add-mgmt-comments/add-mgmt-comments.component';
import { SurveyReportComponent } from './audit-reports/survey-report/survey-report.component';
import { FillSurveyComponent } from './audit-reports/survey-report/fill-survey/fill-survey.component';
import { DepartmentRiskAssessmentComponent } from './department-audit/department-risk-assessment/department-risk-assessment.component';
import { RiskAddInfoComponent } from './department-audit/department-risk-assessment/risk-add-info/risk-add-info.component'; 
import { ReviewRiskAssessmentComponent } from './department-audit/department-review-risk-assessment/review-risk-assessment.component';
import { ReviewRiskSummaryComponent } from './department-audit/department-review-risk-assessment/review-risk-summary/review-risk-summary.component';
import { ApproveRiskAssessmentComponent } from './department-audit/department-approve-risk-assessment/approve-risk-assessment.component';
import { ApproveRiskSummaryComponent } from './department-audit/department-approve-risk-assessment/approve-risk-summary/approve-risk-summary.component';
import { DepartmentRiskScoreComponent } from './department-audit/department-risk-score/department-risk-score.component';
import { DepartmentScoreCardComponent } from './department-audit/department-score-card/department-score-card.component';
import { DepartmentAuditPlanComponent } from './department-audit/department-audit-plan/department-audit-plan.component';
import { DepartmentApproveAuditPlanComponent } from './department-audit/department-approve-audit-plan/department-approve-audit-plan.component';
import { DepartmentAuditEngagementPlanComponent } from './department-audit/department-audit-engagement-plan/department-audit-engagement-plan.component';
import { EngagementPlanSummaryComponent } from './department-audit/department-audit-engagement-plan/engagement-plan-summary/engagement-plan-summary.component';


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
        IapListComponent,
        AuditReportsComponent,
        ReportFindingsComponent,
        DraftReportComponent,
        ClosingMeetingComponent,
        ManagementCommentsComponent,
        FinalReportComponent,
        AddFindingsComponent,
        AddFindingsFormComponent,
        ReportApprovalRejectCommonComponent,
        ViewAllFindingsWithAddComponent,
        AddMgmtCommentsComponent,
        SurveyReportComponent,
        FillSurveyComponent,
        DepartmentRiskAssessmentComponent,
        RiskAddInfoComponent,
        ReviewRiskAssessmentComponent,
        ReviewRiskSummaryComponent,
        ApproveRiskAssessmentComponent,
        ApproveRiskSummaryComponent,
        DepartmentRiskScoreComponent,
        DepartmentScoreCardComponent,
        DepartmentAuditPlanComponent,
        DepartmentApproveAuditPlanComponent,
        DepartmentAuditEngagementPlanComponent,
        EngagementPlanSummaryComponent,
        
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
